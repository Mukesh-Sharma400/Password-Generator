# Password Generator

![Password Generator](./screenshot.png)

Makes strong random passwords in your browser. Nothing is sent to a server, and passwords are never saved.

Live site: https://password-generator-zeta-rust.vercel.app

## Features

- Passwords from 8 to 64 characters, using the browser's secure random generator.
- Choose uppercase, lowercase, numbers and symbols. Every type you pick appears at least once.
- Skip look-alike characters, such as l, 1, O and 0.
- Numbers and symbols have their own colours, so a password is easy to read and type.
- A strength rating with an estimate of how long the password would take to guess. The page colour changes with it.
- Copy in one click. Your settings are remembered for next time.
- Works on phones, with a keyboard and with screen readers.

The estimate assumes an attacker who tries 100 billion passwords a second.

## Technologies Used

- [Next.js](https://nextjs.org/) and [React](https://react.dev/)
- [styled-components](https://styled-components.com/)

## Getting Started

You need [Node.js](https://nodejs.org/) 26.

```bash
git clone https://github.com/Mukesh-Sharma400/Password-Generator.git
cd Password-Generator
npm install
npm run dev
```

Then open http://localhost:3000.

Run the checks with `npm test` and `npm run lint`.

## Author

[Mukesh Sharma](https://mukesh-sharma.vercel.app/)
