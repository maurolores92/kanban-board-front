import { useMutation } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { getErrorMessage } from 'src/services/http'

type Options<TInput, TOutput> = {
  mutationFn: (input: TInput) => Promise<TOutput>
  onSuccess?: (output: TOutput, input: TInput) => unknown
  onError?: () => unknown
  successMessage?: string | ((output: TOutput) => string)
  errorMessage: string
}

/** Mutación que siempre le avisa al usuario cómo terminó. */
export const useToastMutation = <TInput = void, TOutput = unknown>({
  mutationFn,
  onSuccess,
  onError,
  successMessage,
  errorMessage
}: Options<TInput, TOutput>) =>
  useMutation({
    mutationFn,
    onSuccess: async (output, input) => {
      await onSuccess?.(output, input)
      if (successMessage) toast.success(typeof successMessage === 'string' ? successMessage : successMessage(output))
    },
    onError: error => {
      toast.error(getErrorMessage(error, errorMessage))
      onError?.()
    }
  })
