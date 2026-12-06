import './App.css'
import { ActionProvider } from './context/ActionContext'
import CommandBar from './components/CommandBar'
import BriefingPanel from './components/BriefingPanel'
import CommitmentsPanel from './components/CommitmentsPanel'

export default function App() {
  return (
    <ActionProvider>
      <div className="shell">
        <header className="topbar">
          <h1>MNEMORA</h1>
          <p>Your AI chief of staff</p>
        </header>

        <CommandBar />

        <div className="grid">
          <BriefingPanel />
          <CommitmentsPanel />
        </div>
      </div>
    </ActionProvider>
  )
}