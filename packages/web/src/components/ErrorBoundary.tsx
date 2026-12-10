import { Component, type ReactNode } from 'react';
import { Card } from './ui/card';
export class ErrorBoundary extends Component<
  {
    children: ReactNode;
  },
  {
    failed: boolean;
  }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? <Card>Unable to display this section.</Card> : this.props.children;
  }
}
