"use client";

import { Component, type ErrorInfo, type ReactNode } from "react";
import { RefreshCw, Shuffle } from "lucide-react";

interface Props { children: ReactNode; onRetry: () => void; onChoose: () => void; onMenu: () => void; }
interface State { failed: boolean; }

export class RealmErrorBoundary extends Component<Props, State> {
  state: State = { failed: false };
  static getDerivedStateFromError(): State { return { failed: true }; }
  componentDidCatch(error: Error, info: ErrorInfo) {
    if (process.env.NODE_ENV === "development") console.error("Realm runtime error", error, info);
  }
  componentDidUpdate(previous: Props) {
    if (previous.children !== this.props.children && this.state.failed) this.setState({ failed: false });
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return <div className="signal-lost"><span>RUNTIME RECOVERY PROTOCOL</span><h1>REALM SIGNAL LOST</h1><p>This Realm stopped unexpectedly. Your saved profile is safe.</p><div><button onClick={() => { this.setState({ failed: false }); this.props.onRetry(); }}><RefreshCw /> RETRY SIGNAL</button><button onClick={this.props.onChoose}><Shuffle /> CHOOSE ANOTHER</button><button onClick={this.props.onMenu}>MAIN MENU</button></div></div>;
  }
}
