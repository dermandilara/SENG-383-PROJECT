// v1.0 gate: the course requires at least 60% global branch coverage. CI fails below these values.
module.exports = { coverageThreshold: { global: { branches: 60, statements: 60, lines: 60, functions: 60 } } };
