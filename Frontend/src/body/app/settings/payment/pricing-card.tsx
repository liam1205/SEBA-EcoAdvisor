import { Button } from 'primereact/button';
import { Card } from 'primereact/card';
import { Divider } from 'primereact/divider';
import { Status } from '../../../../assets/status/status';

type PricingCardProps = {
    name: string;
    price: { amount: number; model: string };
    options: string[];
    recommended: boolean;
    selected: boolean;
    onSelect: () => void;
};

const PricingCard = ({
    name,
    price,
    options,
    recommended,
    selected,
    onSelect,
}: PricingCardProps) => {
    return (
        <div className='relative'>
            {recommended && (
                <Status
                    className='absolute top-2 right-[-1rem] rotate-45 text-xs font-bold'
                    name={'Bestseller'}
                    color={'green'}
                ></Status>
            )}
            <Card
                className={`${!selected ? 'border-rounded' : 'border-1 border-blue-600 shadow-none'}`}
            >
                <div className='flex w-full justify-center text-xl font-bold'>
                    {name}
                </div>
                <Divider />
                <div className='flex w-full justify-center gap-x-2 text-3xl font-bold'>
                    <div className='flex flex-col items-center justify-center'>
                        {price.amount}€
                        <div className='flex items-center text-sm'>
                            <p>per {price.model}</p>
                        </div>
                    </div>
                </div>
                <Divider />
                <div className='flex flex-col lg:h-56 lg:justify-start xl:h-48 2xl:h-40'>
                    {options.map((element) => (
                        <div className='flex' key={element}>
                            <div className='pi pi-check-circle text-green mt-1 mr-2'></div>
                            <div>{element}</div>
                        </div>
                    ))}
                </div>
                <Divider />
                <div className='mb-2 flex justify-center'>
                    {!selected && (
                        <Button
                            className='h-9'
                            icon='pi pi-plus'
                            size='small'
                            label='Choose'
                            onClick={onSelect}
                        ></Button>
                    )}
                    {selected && (
                        <Button
                            className='h-9'
                            size='small'
                            icon='pi pi-check'
                            label='Selected'
                            disabled
                        ></Button>
                    )}
                </div>
            </Card>
        </div>
    );
};

export default PricingCard;
