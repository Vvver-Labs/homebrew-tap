# Formula & Cask Authoring Guide

This tap (`vvver-labs/tap`) stays clean until a Vvver CLI or macOS app has a
public, versioned release artifact with a verified SHA-256 checksum.

## Adding a formula

Generate a SHA-256 pinned formula using `scripts/render-formula.mjs`:

```bash
node scripts/render-formula.mjs \
  --name vvver \
  --desc "Vvver Labs OIDC terminal client" \
  --homepage "https://auth.vvver.com" \
  --url "https://github.com/Vvver-Labs/homebrew-tap/releases/download/v0.1.0/vvver-0.1.0.tar.gz" \
  --sha256 "<64-hex-sha256>" \
  --bin vvver \
  --out Formula/vvver.rb
```

## Rules

- Always use HTTPS URLs pointing to immutable versioned release tarballs or bottles.
- Always pin the exact 64-hex SHA-256 digest (`shasum -a 256 <artifact>`).
- Never publish placeholder formulae or private repository tokens into this public tap.
- Verify locally with `brew audit --strict --formula Formula/<name>.rb` and `brew test <name>` before opening a PR.
