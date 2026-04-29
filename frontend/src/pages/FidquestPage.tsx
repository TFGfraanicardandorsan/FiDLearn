import { useAuth } from '../context/AuthContext';
import FidquestHeader from '../components/fidquest/FidquestHeader';
import FidquestSetupScreen from '../components/fidquest/FidquestSetupScreen';
import FidquestPreparingScreen from '../components/fidquest/FidquestPreparingScreen';
import FidquestReadyScreen from '../components/fidquest/FidquestReadyScreen';
import FidquestGameScreen from '../components/fidquest/FidquestGameScreen';
import useFidquestGame from '../hooks/useFidquestGame';

export default function FidquestPage() {
  const { user } = useAuth();
  const { asignaturas, loadingAsignaturas, uploading, starting,
    submitting, stage, error, narrationEnabled, documento, documentStatus,questionnaire, 
    partida, currentQuestion, file, titulo, asignaturaId, feedback,comodinEffect, 
    usingComodin, timeLeft, selectedOption, statusMessage,polling, finishReason, score, 
    usedComodines, total, currentNumber, currentProgress,selectedAsignatura,
    isPreparing,isReady,isGame,isSetup,canStartGame,defaultTotalQuestions,setNarrationEnabled,
    voiceGender, setVoiceGender, setFile,setTitulo,
    setAsignaturaId,handleUpload,handleStartGame,handleAnswer,handleUseComodin,handlePlantarse,handleRepeatVoice,
    resetFlow } = useFidquestGame();

  return (
    <div className="relative overflow-hidden rounded-3xl border border-slate-200/70 bg-slate-950 text-white shadow-2xl shadow-slate-900/40">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(56,189,248,0.2),_transparent_32%),radial-gradient(circle_at_top_right,_rgba(16,185,129,0.18),_transparent_28%),linear-gradient(180deg,_rgba(15,23,42,1)_0%,_rgba(2,6,23,1)_100%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:72px_72px] opacity-25" />

      <div className="relative px-4 py-5 sm:px-6 lg:px-8 lg:py-8">
        <FidquestHeader
          userName={user?.username}
          title="Sube un PDF, prepara el cuestionario y juega en la misma pantalla."
          description="Esta vista conecta la subida de documentos, el indexado asíncrono, la creación del cuestionario y el arranque de la partida sobre el backend real."
          narrationEnabled={narrationEnabled}
          onToggleNarration={() => setNarrationEnabled((current) => !current)}
          voiceGender={voiceGender}
          onVoiceGenderChange={setVoiceGender}
        />

        {error && (
          <div className="mb-5 rounded-2xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
            {error}
          </div>
        )}

        {isSetup && (
          <FidquestSetupScreen
            loadingAsignaturas={loadingAsignaturas}
            asignaturas={asignaturas}
            selectedAsignatura={selectedAsignatura}
            asignaturaId={asignaturaId}
            onAsignaturaChange={setAsignaturaId}
            file={file}
            onFileChange={setFile}
            titulo={titulo}
            onTituloChange={setTitulo}
            onSubmit={handleUpload}
            uploading={uploading}
            onReset={resetFlow}
          />
        )}

        {isPreparing && (
          <FidquestPreparingScreen
            statusMessage={statusMessage}
            documento={documento}
            documentStatus={documentStatus}
            questionnaire={questionnaire}
            polling={polling}
            onReset={resetFlow}
          />
        )}

        {isReady && (
          <FidquestReadyScreen
            statusMessage={statusMessage}
            documento={documento}
            documentStatus={documentStatus}
            questionnaire={questionnaire}
            onStartGame={handleStartGame}
            starting={starting}
            canStart={canStartGame}
          />
        )}

        {isGame && (
          <FidquestGameScreen
            stage={stage}
            partida={partida}
            currentQuestion={currentQuestion}
            documentStatus={documentStatus}
            documento={documento}
            questionnaire={questionnaire}
            score={score}
            total={total}
            currentNumber={currentNumber}
            currentProgress={currentProgress}
            timeLeft={timeLeft}
            feedback={feedback}
            selectedOption={selectedOption}
            submitting={submitting}
            finishReason={finishReason}
            usedComodines={usedComodines}
            comodinEffect={comodinEffect}
            usingComodin={usingComodin}
            onUseComodin={handleUseComodin}
            onAnswer={handleAnswer}
            onPlantarse={handlePlantarse}
            onRepeatVoice={handleRepeatVoice}
            onStartGame={handleStartGame}
            onReset={resetFlow}
            defaultTotalQuestions={defaultTotalQuestions}
          />
        )}
      </div>
    </div>
  );
}