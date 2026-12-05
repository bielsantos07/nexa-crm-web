import { useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { errorMessage } from '../lib/api'

export function useOperation<TData, TVariables>(
  mutationFn: (variables: TVariables) => Promise<TData>,
  settings: { message: string; invalidate?: readonly (readonly unknown[])[]; onSuccess?: (data: TData) => void },
) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    gcTime: 0,
    onSuccess: async (data) => {
      await Promise.all((settings.invalidate ?? []).map((queryKey) => queryClient.invalidateQueries({ queryKey })))
      toast.success(settings.message)
      settings.onSuccess?.(data)
    },
    onError: (error) => { toast.error(errorMessage(error)) },
  })
}
