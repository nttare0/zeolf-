import { describe, it, expect } from 'vitest';
import Navigation from '../Navigation';

describe('Navigation Component', () => {
	it('renders correctly', () => {
		const { container } = render(<Navigation />);
		expect(container).toBeInTheDocument();
	});

	it('contains the correct links', () => {
		const { getByText } = render(<Navigation />);
		expect(getByText('Home')).toBeInTheDocument();
		expect(getByText('About')).toBeInTheDocument();
		expect(getByText('Contact')).toBeInTheDocument();
	});
});