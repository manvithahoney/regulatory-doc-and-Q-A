import "../src/tokens.css";

/** @type {import('@storybook/react').Preview} */
const preview = {
  parameters: {
    backgrounds: {
      default: "app",
      values: [
        { name: "app", value: "#F7F5F2" },
        { name: "dark", value: "#1C1A17" },
      ],
    },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
};
export default preview;
