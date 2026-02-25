import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import TextInput from '../components/TextInput';

describe('TextInput', () => {
  it('renders the textarea and generate button', () => {
    render(<TextInput onGenerate={vi.fn()} loading={false} />);
    expect(screen.getByRole('textbox', { name: /image prompt/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /generate image/i })).toBeInTheDocument();
  });

  it('button is disabled when textarea is empty', () => {
    render(<TextInput onGenerate={vi.fn()} loading={false} />);
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('button becomes enabled when user types a prompt', async () => {
    const user = userEvent.setup();
    render(<TextInput onGenerate={vi.fn()} loading={false} />);
    await user.type(screen.getByRole('textbox'), 'a mountain at dawn');
    expect(screen.getByRole('button')).toBeEnabled();
  });

  it('calls onGenerate with trimmed prompt on submit', async () => {
    const user = userEvent.setup();
    const onGenerate = vi.fn();
    render(<TextInput onGenerate={onGenerate} loading={false} />);
    await user.type(screen.getByRole('textbox'), '  sunset over the ocean  ');
    await user.click(screen.getByRole('button'));
    expect(onGenerate).toHaveBeenCalledWith('sunset over the ocean');
  });

  it('does not call onGenerate when only whitespace is typed', async () => {
    const user = userEvent.setup();
    const onGenerate = vi.fn();
    render(<TextInput onGenerate={onGenerate} loading={false} />);
    await user.type(screen.getByRole('textbox'), '   ');
    // Button will still be disabled; force click anyway
    await user.click(screen.getByRole('button'));
    expect(onGenerate).not.toHaveBeenCalled();
  });

  it('shows spinner and "Generating…" text while loading', () => {
    render(<TextInput onGenerate={vi.fn()} loading={true} />);
    expect(screen.getByText(/generating/i)).toBeInTheDocument();
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('disables the textarea while loading', () => {
    render(<TextInput onGenerate={vi.fn()} loading={true} />);
    expect(screen.getByRole('textbox')).toBeDisabled();
  });

  it('displays character count', async () => {
    const user = userEvent.setup();
    render(<TextInput onGenerate={vi.fn()} loading={false} />);
    await user.type(screen.getByRole('textbox'), 'hello');
    expect(screen.getByText('5 / 1000')).toBeInTheDocument();
  });
});
