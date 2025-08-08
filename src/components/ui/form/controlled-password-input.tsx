'use client';

import { Eye, EyeOff, Info } from 'lucide-react';
import { useState } from 'react';
import {
  type FieldPath,
  type FieldValues,
  useFormContext,
} from 'react-hook-form';

import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';

import { cn } from '@/lib/utils';

type ControlledPasswordInputProps<TFormValues extends FieldValues> = {
  name: FieldPath<TFormValues>;
  containerClassName?: string;
  label?: string;
  className?: string;
  placeholder?: string;
  description?: string;
  hideInstructions?: boolean;
};

export const ControlledPasswordInput = <TFormValues extends FieldValues>({
  className,
  name,
  containerClassName,
  label,
  placeholder,
  hideInstructions,
  description,
}: ControlledPasswordInputProps<TFormValues>) => {
  const [showPassword, setShowPassword] = useState(false);
  const form = useFormContext<TFormValues>();

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem
          className={cn(
            'flex h-fit w-full flex-col gap-1.5',
            containerClassName,
          )}
        >
          {label && (
            <div className='flex items-start gap-1'>
              <FormLabel className='text-sm font-semibold'>{label}</FormLabel>

              {!hideInstructions && (
                <Tooltip>
                  <TooltipTrigger type='button'>
                    <Info
                      className='shrink-0 text-muted-foreground'
                      size={16}
                    />
                  </TooltipTrigger>
                  <TooltipContent align='start' alignOffset={10}>
                    <div className='max-w-xs text-xs font-light'>
                      <span className=''>Your password:</span>
                      <ul className='list-disc pl-4'>
                        <li>must be at least 8 characters long.</li>
                        <li>must contain one lowercase letter.</li>
                        <li>must contain one uppercase letter.</li>
                        <li>must contain one number.</li>
                        <li>must contain one special character.</li>
                      </ul>
                    </div>
                  </TooltipContent>
                </Tooltip>
              )}
            </div>
          )}
          <FormControl>
            <div className='relative'>
              <Input
                {...field}
                type={showPassword ? 'text' : 'password'}
                className={cn(className)}
                placeholder={placeholder}
                value={field.value as string}
              />
              <button
                type='button'
                className='absolute right-2 top-2 flex size-6 items-center justify-center rounded-md bg-transparent transition-colors hover:bg-foreground/10'
                onClick={togglePasswordVisibility}
              >
                {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                <span className='sr-only'>
                  {showPassword ? 'Hide password' : 'Show password'}
                </span>
              </button>
            </div>
          </FormControl>
          {!!description && <FormDescription>{description}</FormDescription>}
          <FormMessage />
        </FormItem>
      )}
    />
  );
};
