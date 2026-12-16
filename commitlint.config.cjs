// semantic-release reads these to pick the version and write the changelog.
module.exports = {
  extends: ["@commitlint/config-conventional"],
  rules: {
    // Allow subjects that start with an acronym, like "QA".
    "subject-case": [0],
    // Allow long body lines (paths, test titles).
    "body-max-line-length": [0],
  },
};
