
import { agent } from '@/services/langchain/agent';
import { main } from '@/services/langgraph/graph';
import { Streamdown } from 'streamdown';
const page = async () => {

  const result = await main()
  console.log(result,"res")

  /*   const rawContent = result?.messages[result?.messages.length - 1]?.content */
  /*  const contentString = (() => {
     if (rawContent == null) return undefined
     if (typeof rawContent === 'string') return rawContent
     if (Array.isArray(rawContent)) {
       return rawContent
         .map(item => {
           if (typeof item === 'string') return item
           if (typeof item === 'object' && item !== null) {
             if ('text' in item && typeof (item as any).text === 'string') return (item as any).text
             if ('content' in item) {
               const c = (item as any).content
               if (typeof c === 'string') return c
               if (Array.isArray(c)) return c.map((sub:any) => typeof sub === 'string' ? sub : (sub?.text ?? JSON.stringify(sub))).join('')
             }
             return JSON.stringify(item)
           }
           return String(item)
         })
         .join('')
     }
     return String(rawContent)
   })() */

  return (
    <Streamdown>{JSON.stringify(result, null, 4)}</Streamdown>
  )
}
export default page