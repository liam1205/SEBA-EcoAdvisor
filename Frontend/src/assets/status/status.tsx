import { Tag } from 'primereact/tag';

type StatusProps = {
    name: string;
    color: 'green' | 'red' | 'yellow' | 'gray' | 'orange';
    className?: string;
};

export const Status = ({ name, color, className }: StatusProps) => {
    return (
        <>
            {color === 'green' && (
                <Tag
                    className={className}
                    severity='success'
                    value={`${name}`}
                    rounded
                ></Tag>
            )}
            {color === 'red' && (
                <Tag severity='danger' value={`${name}`} rounded></Tag>
            )}
            {color === 'yellow' && (
                <Tag
                    style={{ background: 'yellow' }}
                    value={`${name}`}
                    rounded
                ></Tag>
            )}
            {color === 'gray' && (
                <Tag
                    style={{ background: 'gray' }}
                    value={`${name}`}
                    rounded
                ></Tag>
            )}
            {color === 'orange' && (
                <Tag severity='warning' value={`${name}`} rounded></Tag>
            )}
        </>
    );
};
