import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import PetProfileForm from './PetProfileForm';
import { addDoc, collection } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

// Mock Firebase services
jest.mock('../../firebase/firebaseConfig', () => ({
  db: {},
  storage: {},
}));

jest.mock('firebase/firestore', () => ({
  ...jest.requireActual('firebase/firestore'),
  collection: jest.fn(),
  addDoc: jest.fn(),
}));

jest.mock('firebase/storage', () => ({
  ...jest.requireActual('firebase/storage'),
  ref: jest.fn(),
  uploadBytes: jest.fn(),
  getDownloadURL: jest.fn(),
}));

// Mock URL.createObjectURL which is used for image preview
global.URL.createObjectURL = jest.fn(() => 'mock-preview-url');

describe('PetProfileForm', () => {
  const mockUser = { uid: 'test-user-123' };
  const mockOnProfileCreated = jest.fn();
  const mockCollectionRef = 'mock-collection-ref';

  beforeEach(() => {
    // Clear all mocks before each test
    addDoc.mockClear();
    collection.mockClear();
    uploadBytes.mockClear();
    getDownloadURL.mockClear();
    mockOnProfileCreated.mockClear();
    global.URL.createObjectURL.mockClear();
    
    // Provide default mock implementations
    collection.mockReturnValue(mockCollectionRef);
    addDoc.mockResolvedValue({ id: 'new-pet-doc-id' });
    uploadBytes.mockResolvedValue({});
    getDownloadURL.mockResolvedValue('mock-image-url');
  });

  it('renders the pet profile form correctly', () => {
    render(<PetProfileForm user={mockUser} onProfileCreated={mockOnProfileCreated} />);

    expect(screen.getByRole('heading', { name: "Create Your Pet's Profile" })).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Pet's Name")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Pet's Bio")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Pet's Age")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Pet's Breed")).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Create Profile' })).toBeInTheDocument();
  });

  it('displays an error if the pet name is not provided', async () => {
    render(<PetProfileForm user={mockUser} onProfileCreated={mockOnProfileCreated} />);

    fireEvent.click(screen.getByRole('button', { name: 'Create Profile' }));

    await waitFor(() => {
      expect(screen.getByText("Please enter your pet\'s name.")).toBeInTheDocument();
    });
    expect(addDoc).not.toHaveBeenCalled();
  });

  it('allows a user to create a profile with an image', async () => {
    const { container } = render(<PetProfileForm user={mockUser} onProfileCreated={mockOnProfileCreated} />);

    const petNameInput = screen.getByPlaceholderText("Pet's Name");
    const petBioInput = screen.getByPlaceholderText("Pet's Bio");
    const petAgeInput = screen.getByPlaceholderText("Pet's Age");
    const petBreedInput = screen.getByPlaceholderText("Pet's Breed");
    const fileInput = container.querySelector('input[type="file"]');
    const submitButton = screen.getByRole('button', { name: 'Create Profile' });
    
    const fakeImageFile = new File(['sample'], 'pet.png', { type: 'image/png' });

    // Simulate user filling out the form
    fireEvent.change(petNameInput, { target: { value: 'Fido' } });
    fireEvent.change(petBioInput, { target: { value: 'A friendly dog.' } });
    fireEvent.change(petAgeInput, { target: { value: '3' } });
    fireEvent.change(petBreedInput, { target: { value: 'Golden Retriever' } });
    fireEvent.change(fileInput, { target: { files: [fakeImageFile] } });

    // Check for image preview
    await waitFor(() => {
        expect(screen.getByAltText('Pet preview')).toBeInTheDocument();
        expect(screen.getByAltText('Pet preview').src).toContain('mock-preview-url');
    });

    // Simulate form submission
    fireEvent.click(submitButton);

    // Wait for all asynchronous operations to complete
    await waitFor(() => {
      expect(uploadBytes).toHaveBeenCalled();
      expect(getDownloadURL).toHaveBeenCalled();
      expect(addDoc).toHaveBeenCalledWith(mockCollectionRef, {
        userId: mockUser.uid,
        petName: 'Fido',
        petBio: 'A friendly dog.',
        petAge: '3',
        petBreed: 'Golden Retriever',
        imageUrl: 'mock-image-url',
      });
      expect(mockOnProfileCreated).toHaveBeenCalledWith({
        id: 'new-pet-doc-id',
        petName: 'Fido',
        petBio: 'A friendly dog.',
        petAge: '3',
        petBreed: 'Golden Retriever',
        imageUrl: 'mock-image-url',
      });
      expect(screen.getByText('Profile created successfully!')).toBeInTheDocument();
    });
  });

  it('allows a user to create a profile without an image', async () => {
    render(<PetProfileForm user={mockUser} onProfileCreated={mockOnProfileCreated} />);

    const petNameInput = screen.getByPlaceholderText("Pet's Name");
    const submitButton = screen.getByRole('button', { name: 'Create Profile' });

    // Fill out just the required field
    fireEvent.change(petNameInput, { target: { value: 'Buster' } });

    // Submit the form
    fireEvent.click(submitButton);

    await waitFor(() => {
        expect(uploadBytes).not.toHaveBeenCalled();
        expect(getDownloadURL).not.toHaveBeenCalled();
        expect(addDoc).toHaveBeenCalledWith(mockCollectionRef, {
            userId: mockUser.uid,
            petName: 'Buster',
            petBio: '',
            petAge: '',
            petBreed: '',
            imageUrl: '',
        });
        expect(mockOnProfileCreated).toHaveBeenCalled();
    });
  });
});
