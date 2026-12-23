import { ref } from 'vue'
import { useCatalog } from '@/modules/catalog'
import { assistantAdapter } from './adapters/assistant.adapter'
import { AUTHOR, freshIdeas, SUGGESTIONS, type ChatMessage, type ChatTurn } from './assistant.types'
import { VOICE } from './assistant.voice'

const open = ref(false)
const thinking = ref(false)
const messages = ref<ChatMessage[]>([
  { id: 0, author: AUTHOR.ASSISTANT, text: VOICE.welcome(), suggestions: SUGGESTIONS },
])

const toTurn = ({ author, text, skus }: ChatMessage): ChatTurn => ({
  author,
  text: skus?.length ? `[${skus.join(', ')}] ${text}` : text,
})

export const useAssistant = () => {
  const { products, whenLoaded } = useCatalog()
  const push = (message: Omit<ChatMessage, 'id'>) => messages.value.push({ ...message, id: messages.value.length })
  const ask = async (question: string) => {
    const text = question.trim()
    if (!text || thinking.value) return
    open.value = true
    thinking.value = true
    const history = messages.value.map(toTurn)
    push({ author: AUTHOR.USER, text })
    try {
      await whenLoaded()
      const reply = await assistantAdapter.ask(text, products.value, history)
      const shown = messages.value.flatMap((message) => message.suggestions ?? [])
      const asked = messages.value.filter(({ author }) => author === AUTHOR.USER).map((message) => message.text)
      push({ author: AUTHOR.ASSISTANT, ...reply, suggestions: freshIdeas(reply.suggestions, shown, asked) })
    } catch {
      push({ author: AUTHOR.ASSISTANT, text: VOICE.error, suggestions: [text] })
    } finally {
      thinking.value = false
    }
  }
  return { open, thinking, messages, ask }
}
