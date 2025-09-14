import { expect, it, describe } from "bun:test";
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { Spinner } from './Spinner';

describe('Spinner Component', () => {
  it('should render correctly', () => {
    render(<Spinner />);
    const spinnerElement = screen.getByTestId('spinner');

    expect(spinnerElement).toBeInTheDocument();
    expect(spinnerElement).toBeVisible();
  });
});
