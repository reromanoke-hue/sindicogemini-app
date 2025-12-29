import Image from 'next/image';

interface LogoProps {
    size?: number;
    className?: string;
}

export default function Logo({ size = 40, className = '' }: LogoProps) {
    return (
        <Image
            src="/logo.jpeg"
            alt="SíndicoDoc Logo"
            width={size}
            height={size}
            className={`rounded-lg object-cover ${className}`}
            priority
        />
    );
}
