import type { CodeLanguage, LogicProblem, PseudoProblem, SyntaxChallenge } from '@/types';

export interface LogicEvaluation {
  accepted: boolean;
  score: number;
  matchedApproaches: { name: string; feedback: string; bonus?: boolean }[];
  coveredEdgeCases: string[];
  hasComplexityAnalysis: boolean;
  suggestions: string[];
  summary: string;
}

export function evaluateLogicApproach(
  problem: LogicProblem,
  strategyText: string,
  stepsText: string,
  edgeCasesText: string,
  complexityText: string,
): LogicEvaluation {
  const combined = `${strategyText} ${stepsText} ${edgeCasesText} ${complexityText}`.toLowerCase();
  const wordCount = combined.trim().split(/\s+/).filter(Boolean).length;

  const matchedApproaches = problem.approaches
    .filter((approach) => approach.keywords.some((kw) => combined.includes(kw.toLowerCase())))
    .map(({ name, feedback, bonus }) => ({ name, feedback, bonus }));

  const coveredEdgeCases = problem.edgeCaseHints.filter((hint) =>
    combined.includes(hint.toLowerCase()),
  );

  const hasComplexityAnalysis = problem.complexityKeywords.some((kw) =>
    `${complexityText} ${combined}`.includes(kw.toLowerCase()),
  );

  let score = 0;
  if (wordCount >= 12) score += 15;
  if (wordCount >= 30) score += 10;

  if (matchedApproaches.length > 0) {
    score += 40;
    if (matchedApproaches.some((a) => a.bonus)) score += 10;
  }

  if (coveredEdgeCases.length > 0) score += Math.min(15, coveredEdgeCases.length * 8);
  if (hasComplexityAnalysis) score += 10;

  score = Math.min(100, score);

  const suggestions: string[] = [];
  if (matchedApproaches.length === 0) {
    suggestions.push(
      `Name the core data structure or algorithm (valid options include: ${problem.approaches
        .map((a) => a.name)
        .join(', ')}).`,
    );
  }
  if (coveredEdgeCases.length === 0) {
    suggestions.push(
      `Consider edge cases like: ${problem.edgeCaseHints.slice(0, 3).join(', ')}.`,
    );
  }
  if (!hasComplexityAnalysis) {
    suggestions.push('Add Big-O time and space complexity (e.g., O(n) time, O(1) space).');
  }
  if (wordCount < 18) {
    suggestions.push('Expand your step-by-step reasoning so a peer or interviewer can trace your logic.');
  }

  const accepted = score >= 55 && matchedApproaches.length > 0;
  const summary = accepted
    ? `Valid reasoning detected (${matchedApproaches.map((a) => a.name).join(' + ')}). Multiple approaches are accepted — strong clarity!`
    : 'Your explanation needs a clearer algorithmic strategy before it can pass evaluation.';

  return {
    accepted,
    score,
    matchedApproaches,
    coveredEdgeCases,
    hasComplexityAnalysis,
    suggestions,
    summary,
  };
}

export interface SyntaxTestResult {
  description: string;
  passed: boolean;
  actual?: string;
  expected?: string;
  error?: string;
}

export interface SyntaxEvaluation {
  accepted: boolean;
  score: number;
  patternChecks: { label: string; passed: boolean }[];
  testResults: SyntaxTestResult[];
  executionMode: 'runtime-and-syntax' | 'structural-syntax';
  feedback: string;
}

function deepEqual(a: unknown, b: unknown): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

export function evaluateSyntaxSubmission(
  challenge: SyntaxChallenge,
  language: CodeLanguage,
  code: string,
): SyntaxEvaluation {
  const trimmed = code.trim();
  const patterns = challenge.requiredPatterns[language];
  const patternChecks = patterns.map((p) => ({
    label: p.label,
    passed: p.pattern.test(trimmed),
  }));
  const patternPassCount = patternChecks.filter((p) => p.passed).length;

  let testResults: SyntaxTestResult[] = [];
  let executionMode: 'runtime-and-syntax' | 'structural-syntax' = 'structural-syntax';

  if (language === 'javascript' && challenge.jsTestCases && trimmed.length > 0) {
    const fnNameMatch = challenge.functionSignature.javascript.match(/function\s+(\w+)/);
    const fnName = fnNameMatch?.[1];
    if (fnName) {
      executionMode = 'runtime-and-syntax';
      try {
        // Guarded client-side evaluation of pure algorithmic function only.
        const forbidden = /\b(window|document|fetch|XMLHttpRequest|localStorage|sessionStorage|eval|Function|import|require|process)\b/;
        if (forbidden.test(trimmed)) {
          throw new Error('Disallowed browser/system API detected. Write a pure function only.');
        }

        const factory = new Function(`"use strict";\n${trimmed}\nreturn typeof ${fnName} === "function" ? ${fnName} : null;`);
        const userFn = factory() as ((...args: unknown[]) => unknown) | null;

        if (!userFn) {
          throw new Error(`Could not find function "${fnName}". Keep the required signature.`);
        }

        testResults = challenge.jsTestCases.map((tc) => {
          try {
            const actual = userFn(...structuredClone(tc.args));
            const passed = deepEqual(actual, tc.expected);
            return {
              description: tc.description,
              passed,
              actual: JSON.stringify(actual),
              expected: JSON.stringify(tc.expected),
            };
          } catch (err) {
            return {
              description: tc.description,
              passed: false,
              error: err instanceof Error ? err.message : 'Runtime error',
            };
          }
        });
      } catch (err) {
        testResults = [
          {
            description: 'Compile / Load Submission',
            passed: false,
            error: err instanceof Error ? err.message : 'Syntax error in JavaScript code.',
          },
        ];
      }
    }
  }

  let score = 0;
  if (executionMode === 'runtime-and-syntax' && testResults.length > 0) {
    const testPassRate = testResults.filter((t) => t.passed).length / testResults.length;
    const syntaxRate = patternChecks.length > 0 ? patternPassCount / patternChecks.length : 1;
    score = Math.round(testPassRate * 75 + syntaxRate * 25);
  } else {
    const nonEmptyBonus = trimmed.split('\n').filter((l) => l.trim() && !l.trim().startsWith('//') && !l.trim().startsWith('#')).length >= 3 ? 20 : 0;
    const syntaxRate = patternChecks.length > 0 ? patternPassCount / patternChecks.length : 0;
    score = Math.min(100, Math.round(syntaxRate * 80 + nonEmptyBonus));
  }

  const allTestsPassed =
    executionMode === 'runtime-and-syntax'
      ? testResults.length > 0 && testResults.every((t) => t.passed)
      : patternPassCount === patternChecks.length && score >= 80;

  const feedback = allTestsPassed
    ? executionMode === 'runtime-and-syntax'
      ? 'All JavaScript test cases and syntax checks passed!'
      : `All ${language.toUpperCase()} structural syntax checks passed! (Note: client-side runtime execution runs for JavaScript; other languages are verified structurally.)`
    : executionMode === 'runtime-and-syntax'
      ? 'Some test cases or syntax checks did not pass yet. Inspect the output below and refine your code.'
      : `Passed ${patternPassCount}/${patternChecks.length} ${language.toUpperCase()} structural checks. Complete the missing constructs to pass.`;

  return {
    accepted: allTestsPassed,
    score,
    patternChecks,
    testResults,
    executionMode,
    feedback,
  };
}

export interface PseudoEvaluation {
  accepted: boolean;
  score: number;
  steps: { label: string; passed: boolean }[];
  hasControlStructure: boolean;
  feedback: string;
}

export function evaluatePseudocode(
  problem: PseudoProblem,
  pseudoText: string,
): PseudoEvaluation {
  const lower = pseudoText.toLowerCase();
  const lines = pseudoText.split('\n').filter((l) => l.trim().length > 0);

  const steps = problem.expectedSteps.map((step) => ({
    label: step.label,
    passed: step.keywords.some((kw) => lower.includes(kw.toLowerCase())),
  }));

  const passedCount = steps.filter((s) => s.passed).length;
  const hasControlStructure =
    /\b(if|while|for|repeat|until|else|return|begin|end)\b/i.test(pseudoText);

  const baseScore = steps.length > 0 ? Math.round((passedCount / steps.length) * 85) : 0;
  const structureBonus = hasControlStructure && lines.length >= 4 ? 15 : hasControlStructure ? 8 : 0;
  const score = Math.min(100, baseScore + structureBonus);
  const accepted = score >= 68 && passedCount >= Math.ceil(steps.length * 0.65);

  const feedback = accepted
    ? `Solid pseudocode logic! Covered ${passedCount}/${steps.length} essential algorithmic steps with clear control flow.`
    : `Covered ${passedCount}/${steps.length} expected steps. Add missing logic blocks or compare with the hint below.`;

  return {
    accepted,
    score,
    steps,
    hasControlStructure,
    feedback,
  };
}
