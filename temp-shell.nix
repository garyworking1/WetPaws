let
  pkgs = import <nixpkgs> {};
in
pkgs.mkShell {
  buildInputs = [
    pkgs.nodejs_20
    pkgs.jdk
    pkgs.android-tools
    pkgs.android-sdk
  ];
  shellHook = ''
    export ANDROID_SDK_ROOT="${pkgs.android-sdk}/libexec/android-sdk"
    export JAVA_HOME="${pkgs.jdk}"
  '';
}
