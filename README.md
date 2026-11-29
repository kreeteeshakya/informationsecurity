# Compiler Design Laboratory

A small static website for your Compiler Design assignment. Lab 01 demonstrates a Caesar cipher with a bitwise conditional wrap correction, encryption, decryption, character mapping, binary trace, and brute-force search.

## Run locally

1. Extract the ZIP file.
2. Open the `compiler-design-lab` folder in VS Code.
3. Open `index.html` in a browser, or use the VS Code Live Server extension.
4. Type a message and choose Encrypt, Decrypt, or Brute force.

No build tools or dependencies are required.

## Bitwise detail

The alphabet has 26 values, and 26 is not a power of two. Therefore, masking with `& 31` alone is not equivalent to modulo 26. This project uses a bitwise AND mask to conditionally apply the wrap correction:

- Encryption: `sum - (26 & -Number(sum >= 26))`
- Decryption: `difference + (26 & -Number(difference < 0))`

The key is normalized to 0–25, so at most one correction is needed. The website preserves digits and punctuation, removes whitespace, and maps A–Z to 0–25.

## Publish with GitHub Pages

1. Create a GitHub repository and upload the contents of this folder.
2. Open repository **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select branch `main` and folder `/ (root)`, then save.
5. GitHub will provide your website URL after deployment.
