import { createRoot } from 'react-dom/client'
import SkillsDemo from './SkillsDemo'

const el = document.getElementById('demo')
if (el) createRoot(el).render(<SkillsDemo />)
