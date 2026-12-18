import { Link } from 'react-router-dom';
import logoImg from '../images/logo.jpg';

const sizes = {
  xs: 'h-8 w-8',
  sm: 'h-10 w-10',
  md: 'h-12 w-12',
  lg: 'h-16 w-16',
  xl: 'h-24 w-24',
  '2xl': 'h-32 w-32',
};

const Logo = ({
  size = 'md',
  className = '',
  linkTo = '/',
  rounded = true,
}) => {
  const img = (
    <img
      src={logoImg}
      alt="Hotel Shiv Ganga Retreat logo"
      className={`${sizes[size]} object-contain ${rounded ? 'rounded-full' : ''} ${className}`}
    />
  );

  if (linkTo) {
    return (
      <Link to={linkTo} className="inline-flex shrink-0" aria-label="Hotel Shiv Ganga Retreat — Home">
        {img}
      </Link>
    );
  }

  return img;
};

export default Logo;
