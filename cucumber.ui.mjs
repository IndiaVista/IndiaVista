export default {
  paths: ["tests/ui/features/**/*.feature"],
  import: [
    "tests/ui/support/**/*.ts",
    "tests/ui/step-definitions/**/*.ts",
  ],
  format: ["progress"],
  publishQuiet: true,
};
