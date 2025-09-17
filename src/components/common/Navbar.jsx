import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { NavLink } from 'react-router-dom';
import './Navbar.css';

const Navbar = ({ user, onSignOut }) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const toggleDropdown = () => setDropdownOpen(!dropdownOpen);

  return (
    <nav className="navbar">
      <h1 className="navbar-title">WetPaws</h1>
      <ul className="navbar-links">
        <li>
          <NavLink to="/" >
            Home
          </NavLink>
        </li>
        <li>
          <NavLink to="/map" >
            Map
          </NavLink>
        </li>
        <li>
          <NavLink to="/about" >
            About
          </NavLink>
        </li>
        {user ? (
          <li className="dropdown">
            <button onClick={toggleDropdown} className="dropdown-toggle">
              {user.email}
            </button>
            {dropdownOpen && (
              <ul className="dropdown-menu">
                <li>
                  <NavLink to="/profile" >
                    Profile
                  </NavLink>
                </li>
                <li>
                  <button onClick={onSignOut}>Sign Out</button>
                </li>
              </ul>
            )}
          </li>
        ) : (
          <li>
            <NavLink to="/auth" >
              Login
            </NavLink>
          </li>
        )}
      </ul>
    </nav>
  );
};

Navbar.propTypes = {
  user: PropTypes.shape({
    email: PropTypes.string.isRequired,
  }),
  onSignOut: PropTypes.func.isRequired,
};

export default Navbar;
