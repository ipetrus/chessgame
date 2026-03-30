/**
 * @jest-environment jsdom
 */
import { render, screen } from '@testing-library/react';
import App from '../src/App';

// Mock react-chessboard since it uses canvas/DOM APIs not available in jsdom
jest.mock('react-chessboard', () => ({
  Chessboard: (props: Record<string, unknown>) => (
    <div data-testid="chessboard" data-position={props.position}>
      Chessboard
    </div>
  ),
}));

describe('App', () => {
  it('renders without crashing', () => {
    render(<App />);
    expect(screen.getByTestId('chessboard')).toBeInTheDocument();
  });

  it('shows both player panels', () => {
    render(<App />);
    expect(screen.getByText('White')).toBeInTheDocument();
    expect(screen.getByText('Black')).toBeInTheDocument();
  });

  it('shows the moves panel', () => {
    render(<App />);
    expect(screen.getByText('Moves')).toBeInTheDocument();
  });

  it('shows game controls', () => {
    render(<App />);
    expect(screen.getByText('New Game')).toBeInTheDocument();
    expect(screen.getByText(/Resign/)).toBeInTheDocument();
    expect(screen.getByText('Undo Move')).toBeInTheDocument();
  });

  it('shows timer config', () => {
    render(<App />);
    expect(screen.getByText('Time Control')).toBeInTheDocument();
  });
});
