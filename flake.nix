{
  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";
    flake-utils.url = "github:numtide/flake-utils";
  };

  outputs = { self, nixpkgs, flake-utils }:
    flake-utils.lib.eachDefaultSystem (system:
      let
        pkgs = import nixpkgs { inherit system; };
        packageJson = builtins.fromJSON (builtins.readFile ./package.json);

        updateNpmHash = pkgs.writeShellScript "update-npm-hash" ''
          set -euo pipefail

          hash="$(
            ${pkgs.nix}/bin/nix run nixpkgs#prefetch-npm-deps -- package-lock.json
          )"

          ${pkgs.gnused}/bin/sed -i.bak \
            -E "s|npmDepsHash = \"[^\"]*\";|npmDepsHash = \"$hash\";|" \
            flake.nix

          rm -f flake.nix.bak
        '';
      in
      {
        packages.default = pkgs.buildNpmPackage {
          pname = packageJson.name;
          version = packageJson.version;

          src = ./.;

          npmDepsHash = "sha256-KTeAPhRBUh1zh7qhJepXtU2Yoy0NY8ZhoTOvE+/1E+k=";

          doCheck = true;

          checkPhase = ''
            npm run check
          '';

          installPhase = ''
            runHook preInstall

            mkdir -p $out
            cp -r dist/* $out/

            runHook postInstall
          '';
        };

        devShells.default = pkgs.mkShell {
          packages = with pkgs; [
            nodejs
          ];
        };

        apps.update-npm-hash = {
          type = "app";
          program = "${updateNpmHash}";
        };

        apps.release = {
          type = "app";
          program = "${pkgs.writeShellScript "release" ''
            set -euo pipefail

            version="''${1:?Usage: nix run .#release -- <version>}"

            ${pkgs.nodejs}/bin/npm version "$version" --no-git-tag-version
            ${pkgs.git}/bin/git add package.json package-lock.json
            ${updateNpmHash}
            ${pkgs.git}/bin/git add flake.nix
            ${pkgs.git}/bin/git commit
            ${pkgs.git}/bin/git tag "v$version"
          ''}";
        };
      }
    );
}
