import * as readline from "readline";

export const log = {
  error: (message: string) => {
    console.log("\x1b[31m%s\x1b[0m", `Error: ${message}`);
  },
  success: (message: string) => {
    console.log("\x1b[32m%s\x1b[0m", message);
  },
  info: (message: string) => {
    console.log("\x1b[36m%s\x1b[0m", message);
  },
};

export const promptConfirm = (question: string): Promise<boolean> => {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise((resolve) => {
    const ask = () => {
      rl.question(`${question} (Y/n) → `, (answer) => {
        const normalized = answer.trim().toLowerCase() || "y";

        if (["y", "yes"].includes(normalized)) {
          rl.close();
          resolve(true);
        } else {
          rl.close();
          resolve(false);
        }
      });
    };

    ask();
  });
};
