import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../App';

describe('App smoke flow', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('goes from student selection to the home page and starts a full round', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByRole('heading', { name: 'Start your word trail' })).toBeInTheDocument();

    await user.type(screen.getByPlaceholderText('Enter student name (e.g. Maya)'), 'Maya');
    await user.click(screen.getByRole('button', { name: /play as student/i }));

    expect(
      screen.getByRole('heading', { name: /play a full round and unlock mystery stickers/i }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /start full round/i }));

    expect(screen.getByRole('heading', { name: 'Fun Word Check' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Step 1 of 6: Test' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Exit' })).toBeInTheDocument();
  });

  it('lets a returning student pick their saved profile', async () => {
    const user = userEvent.setup();
    const first = render(<App />);
    await user.type(screen.getByPlaceholderText('Enter student name (e.g. Maya)'), 'Maya');
    await user.click(screen.getByRole('button', { name: /play as student/i }));
    first.unmount();

    render(<App />);
    expect(screen.getByRole('heading', { name: 'Choose your name' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^maya/i }));

    expect(
      screen.getByRole('heading', { name: /play a full round and unlock mystery stickers/i }),
    ).toBeInTheDocument();
    expect(screen.getByText('Welcome back, Maya')).toBeInTheDocument();
  });
});
