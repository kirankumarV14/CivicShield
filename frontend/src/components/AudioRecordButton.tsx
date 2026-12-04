import { useRef, useState } from 'react';
import { Loader2, Mic, Square } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { transcribeAudio } from '../services/api';

interface AudioRecordButtonProps {
  onTranscribed: (text: string) => void;
  disabled?: boolean;
  className?: string;
}

export function AudioRecordButton({
  onTranscribed,
  disabled = false,
  className = '',
}: AudioRecordButtonProps) {
  const [recording, setRecording] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const { showToast } = useToast();

  const stopStreamTracks = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  };

  const handleToggle = async () => {
    if (transcribing || disabled) return;

    if (recording && mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setRecording(false);
      return;
    }

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia
    ) {
      showToast(
        'Microphone recording requires HTTPS or localhost in this browser.',
        'error'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const preferredMime = MediaRecorder.isTypeSupported('audio/webm')
        ? 'audio/webm'
        : MediaRecorder.isTypeSupported('audio/mp4')
          ? 'audio/mp4'
          : '';

      const recorder = preferredMime
        ? new MediaRecorder(stream, { mimeType: preferredMime })
        : new MediaRecorder(stream);

      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      recorder.onstop = async () => {
        const mime = recorder.mimeType || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type: mime });
        stopStreamTracks();

        if (blob.size < 200) {
          showToast('Recording was too short. Please try again.', 'info');
          return;
        }

        setTranscribing(true);
        try {
          const base64 = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(String(reader.result || ''));
            reader.onerror = () => reject(new Error('Failed to read audio recording.'));
            reader.readAsDataURL(blob);
          });

          const text = await transcribeAudio(base64, mime);
          if (!text) {
            showToast('No speech detected. Please speak clearly and try again.', 'info');
          } else {
            onTranscribed(text);
          }
        } catch (err) {
          showToast(
            err instanceof Error ? err.message : 'Could not transcribe audio.',
            'error'
          );
        } finally {
          setTranscribing(false);
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecording(true);
      showToast('Listening... Tap the mic button again to stop.', 'info');
    } catch {
      stopStreamTracks();
      showToast('Microphone permission was denied or unavailable.', 'error');
    }
  };

  return (
    <button
      type="button"
      onClick={() => void handleToggle()}
      disabled={disabled || transcribing}
      aria-label={
        transcribing
          ? 'Transcribing audio'
          : recording
            ? 'Stop recording audio'
            : 'Record voice question'
      }
      title={
        transcribing
          ? 'Transcribing...'
          : recording
            ? 'Tap to stop recording'
            : 'Speak your question'
      }
      className={`inline-flex items-center justify-center w-10 h-10 rounded transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-50 ${
        recording
          ? 'bg-error text-on-error animate-pulse'
          : 'bg-light-sage text-primary hover:bg-secondary hover:text-on-secondary'
      } ${className}`}
    >
      {transcribing ? (
        <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
      ) : recording ? (
        <Square className="w-4 h-4 fill-current" aria-hidden="true" />
      ) : (
        <Mic className="w-4 h-4" aria-hidden="true" />
      )}
    </button>
  );
}
