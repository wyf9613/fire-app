import { useState, useEffect } from 'react';
import type { AppStage, QuestionnaireAnswers, FireTypeResult, CalculatorParams } from './types';
import { getFireResult } from './lib/classification';
import { DEFAULT_PARAMS } from './lib/fireCalculations';
import { decodeParams } from './lib/urlState';
import Questionnaire from './components/Questionnaire';
import ResultCard from './components/ResultCard';
import Calculator from './components/Calculator';

export default function App() {
  const [stage, setStage] = useState<AppStage>('questionnaire');
  const [fireResult, setFireResult] = useState<FireTypeResult | null>(null);
  const [calcParams, setCalcParams] = useState<CalculatorParams>(DEFAULT_PARAMS);

  // If URL has calculator params, jump straight to calculator
  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    if (sp.has('currentAge')) {
      const params = decodeParams(window.location.search, DEFAULT_PARAMS);
      setCalcParams(params);
      // Use a generic result since we don't have questionnaire answers
      const genericResult = getFireResult({});
      setFireResult(genericResult);
      setStage('calculator');
      // Scroll to calculator if hash present
      if (window.location.hash === '#calculator') {
        setTimeout(() => {
          document.getElementById('calculator')?.scrollIntoView({ behavior: 'smooth' });
        }, 300);
      }
    }
  }, []);

  function handleQuestionnaireComplete(answers: QuestionnaireAnswers) {
    const result = getFireResult(answers);
    setFireResult(result);
    setStage('result');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleContinueToCalculator() {
    if (!fireResult) return;
    // Merge questionnaire-inferred defaults into DEFAULT_PARAMS
    const params: CalculatorParams = {
      ...DEFAULT_PARAMS,
      ...fireResult.defaultParams,
      // If retirementExpenses not set by classification, default to annualExpenses
      retirementExpenses: (fireResult.defaultParams.annualExpenses ?? DEFAULT_PARAMS.annualExpenses),
    };
    setCalcParams(params);
    setStage('calculator');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleRestart() {
    setStage('questionnaire');
    setFireResult(null);
    setCalcParams(DEFAULT_PARAMS);
    // Clear URL params
    window.history.replaceState({}, '', window.location.pathname);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  if (stage === 'questionnaire') {
    return <Questionnaire onComplete={handleQuestionnaireComplete} />;
  }

  if (stage === 'result' && fireResult) {
    return <ResultCard result={fireResult} onContinue={handleContinueToCalculator} />;
  }

  if (stage === 'calculator' && fireResult) {
    return (
      <Calculator
        fireResult={fireResult}
        initialParams={calcParams}
        onRestart={handleRestart}
      />
    );
  }

  return <Questionnaire onComplete={handleQuestionnaireComplete} />;
}
