import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import ImageDisplay from '../components/ImageDisplay';

const FAKE_RESULT = {
  id: 'abc123',
  prompt: 'a sunset over the ocean',
  imageData: 'data:image/png;base64,abc123',
  createdAt: new Date().toISOString(),
};

describe('ImageDisplay', () => {
  it('renders nothing when result and error are both absent', () => {
    const { container } = render(<ImageDisplay result={null} error="" />);
    expect(container).toBeEmptyDOMElement();
  });

  it('shows the error message when error prop is provided', () => {
    render(<ImageDisplay result={null} error="Image generation service is unavailable." />);
    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByText(/image generation service is unavailable/i)).toBeInTheDocument();
  });

  it('renders the generated image with correct src and alt', () => {
    render(<ImageDisplay result={FAKE_RESULT} error="" />);
    const img = screen.getByRole('img');
    expect(img).toHaveAttribute('src', FAKE_RESULT.imageData);
    expect(img).toHaveAttribute('alt', FAKE_RESULT.prompt);
  });

  it('renders the prompt text below the image', () => {
    render(<ImageDisplay result={FAKE_RESULT} error="" />);
    expect(screen.getByText(`"${FAKE_RESULT.prompt}"`)).toBeInTheDocument();
  });

  it('renders the download button', () => {
    render(<ImageDisplay result={FAKE_RESULT} error="" />);
    expect(screen.getByRole('button', { name: /download/i })).toBeInTheDocument();
  });

  it('triggers a download when the download button is clicked', async () => {
    const user = userEvent.setup();
    // Spy on document.createElement to intercept anchor creation
    const clickSpy = vi.fn();
    const createElementSpy = vi.spyOn(document, 'createElement').mockImplementation((tag) => {
      if (tag === 'a') {
        const anchor = document.createElement.wrappedMethod
          ? document.createElement.wrappedMethod.call(document, tag)
          : Object.assign(document.createElementNS('http://www.w3.org/1999/xhtml', 'a'));
        anchor.click = clickSpy;
        return anchor;
      }
      return document.createElementNS('http://www.w3.org/1999/xhtml', tag);
    });

    render(<ImageDisplay result={FAKE_RESULT} error="" />);
    await user.click(screen.getByRole('button', { name: /download/i }));
    expect(clickSpy).toHaveBeenCalled();
    createElementSpy.mockRestore();
  });

  it('prefers showing error over result when both are provided', () => {
    render(<ImageDisplay result={FAKE_RESULT} error="Something went wrong." />);
    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });
});
