import { useState, useEffect } from 'react';
import type { AppStage, QuestionnaireAnswers, FireTypeResult, CalculatorParams } from './types';
import { getFireResult } from './lib/classification';
import { DEFAULT_PARAMS } from './lib/fireCalculations';
import { decodeParams } from './lib/urlState';
import LandingPage from './components/LandingPage';
import Questionnaire from './components/Questionnaire';
import ResultCard from './components/ResultCard';
import Calculator from './components/Calculator';

export default function App() {
  const [stage, setStage]           = useState<AppStage>('landing');
  const [fireResult, setFireResult] = useState<FireTypeResult | null>(null);
  const [calcParams, setCalcParams] = useState<CalculatorParams>(DEFAULT_PARAMS);

  // If URL has calculator params, jump straight to calculator
  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    if (sp.has('currentAge')) {
      const params = decodeParams(window.location.search, DEFAULT_PARAMS);
      setCalcParams(params);
      setFireResult(getFireResult({}));
      setStage('calculator');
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
    const params: CalculatorParams = {
      ...DEFAULT_PARAMS,
      ...fireResult.defaultParams,
      retirementExpenses: fireResult.defaultParams.retirementExpenses
        ?? fireResult.defaultParams.annualExpenses
        ?? DEFAULT_PARAMS.retirementExpenses,
    };
    setCalcParams(params);
    setStage('calculator');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleRestart() {
    setStage('landing');
    setFireResult(null);
    setCalcParams(DEFAULT_PARAMS);
    window.history.replaceState({}, '', window.location.pathname);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  if (stage === 'landing')                      return <LandingPage onStart={() => setStage('questionnaire')} />;
  if (stage === 'questionnaire')                return <Questionnaire onComplete={handleQuestionnaireComplete} />;
  if (stage === 'result' && fireResult)         return <ResultCard result={fireResult} onContinue={handleContinueToCalculator} />;
  if (stage === 'calculator' && fireResult)     return <Calculator fireResult={fireResult} initialParams={calcParams} onRestart={handleRestart} />;

  return <LandingPage onStart={() => setStage('questionnaire')} />;
}
