'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Check, ExternalLink } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useAction } from 'next-safe-action/hooks';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import {
  type UserSettingsFormValues,
  userSettingsSchema,
} from '@/schemas/settings';
import { updateUser } from '@/actions/user';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { FormDescription } from '@/components/ui/form';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { ControlledPasswordInput } from '@/components/ui/form/controlled-password-input';
import { Input } from '@/components/ui/input';

import { onError } from '@/lib/show-error-toast';
import { formatCurrency, formatNumber } from '@/utils/number-functions';
import { paths } from '@/constants/paths';

import { checkDataForSEOCredits } from '@/controller/credits/dataforseo-credits';
import { checkDomDetailerCredits } from '@/controller/credits/domdetailer-credits';

interface UserSettingsFormProps {
  type: 'onboarding' | 'settings';
  initialData?: UserSettingsFormValues;
}

interface ApiKeyState {
  key: string;
  username?: string;
  password?: string;
  minBalanceRequired: number;
  currentBalance: number | null;
  isConfigured: boolean;
  isChecking: boolean;
}

export function UserSettingsForm({ type, initialData }: UserSettingsFormProps) {
  const router = useRouter();
  const [dataForSeoOpen, setDataForSeoOpen] = useState(false);
  const [domDetailerOpen, setDomDetailerOpen] = useState(false);

  const [dataForSeo, setDataForSeo] = useState<ApiKeyState>({
    key: initialData?.dataForSeoPassword || '',
    username: initialData?.dataForSeoUsername || '',
    password: initialData?.dataForSeoPassword || '',
    minBalanceRequired: initialData?.dataForSeoMinBalance || 10,
    currentBalance: null,
    isConfigured: !!(
      initialData?.dataForSeoUsername && initialData?.dataForSeoPassword
    ),
    isChecking: false,
  });

  const [domDetailer, setDomDetailer] = useState<ApiKeyState>({
    key: initialData?.domDetailerApiKey || '',
    minBalanceRequired: initialData?.domDetailerMinBalance || 100,
    currentBalance: null,
    isConfigured: !!initialData?.domDetailerApiKey,
    isChecking: false,
  });

  // Main form for user settings
  const form = useForm<UserSettingsFormValues>({
    resolver: zodResolver(userSettingsSchema),
    defaultValues: {
      firstName: initialData?.firstName || '',
      lastName: initialData?.lastName || '',
      dataForSeoUsername: initialData?.dataForSeoUsername || '',
      dataForSeoPassword: initialData?.dataForSeoPassword || '',
      dataForSeoMinBalance: initialData?.dataForSeoMinBalance || 10,
      domDetailerApiKey: initialData?.domDetailerApiKey || '',
      domDetailerMinBalance: initialData?.domDetailerMinBalance || 100,
    },
  });

  const formErrors = form.formState.errors;
  const dataforseoErrors = [
    formErrors.dataForSeoUsername,
    formErrors.dataForSeoPassword,
    formErrors.dataForSeoMinBalance,
  ];
  const domdetailerErrors = [
    formErrors.domDetailerApiKey,
    formErrors.domDetailerMinBalance,
  ];

  // Update API state when form values change
  useEffect(() => {
    const subscription = form.watch((value) => {
      if (
        value.dataForSeoUsername !== undefined ||
        value.dataForSeoPassword !== undefined ||
        value.dataForSeoMinBalance !== undefined
      ) {
        setDataForSeo((prev) => ({
          ...prev,
          username: value.dataForSeoUsername || prev.username,
          password: value.dataForSeoPassword || prev.password,
          minBalanceRequired:
            value.dataForSeoMinBalance || prev.minBalanceRequired,
        }));
      }

      if (
        value.domDetailerApiKey !== undefined ||
        value.domDetailerMinBalance !== undefined
      ) {
        setDomDetailer((prev) => ({
          ...prev,
          key: value.domDetailerApiKey || prev.key,
          minBalanceRequired:
            value.domDetailerMinBalance || prev.minBalanceRequired,
        }));
      }
    });

    return () => subscription.unsubscribe();
  }, [form]);

  const updateUserAction = useAction(updateUser, {
    onSuccess: () => {
      toast.success(
        type === 'onboarding'
          ? 'Onboarding completed successfully!'
          : 'Settings updated successfully!',
      );
      if (type === 'onboarding') router.push(paths.dashboard.index);
    },
    onError,
  });

  const handleSubmit = async (data: UserSettingsFormValues) => {
    updateUserAction.execute(data);
  };

  // Check DataForSEO balance with the provided credentials
  const checkDataForSeoBalance = async () => {
    const username = form.getValues('dataForSeoUsername');
    const password = form.getValues('dataForSeoPassword');

    if (!username || !password) {
      toast.error('Username and password are required to check balance');
      return false;
    }

    setDataForSeo((prev) => ({ ...prev, isChecking: true }));

    try {
      const balance = await checkDataForSEOCredits(username, password);

      setDataForSeo((prev) => ({
        ...prev,
        currentBalance: balance,
        isChecking: false,
      }));

      const minBalance = form.getValues('dataForSeoMinBalance');
      if (balance < minBalance) {
        toast.error(
          `Your DataForSEO balance (${formatCurrency(balance, 4)}) is below the minimum required (${formatCurrency(minBalance, 2)})`,
        );
        return false;
      } else {
        toast.success(`DataForSEO balance: ${formatCurrency(balance, 4)}`);
        return true;
      }
    } catch (error) {
      setDataForSeo((prev) => ({ ...prev, isChecking: false }));
      toast.error(`Failed to check DataForSEO balance`, {
        description: error instanceof Error ? error.message : 'Unknown error',
      });
      return false;
    }
  };

  // Check DOM Detailer balance with the provided key
  const checkDomDetailerBalance = async () => {
    const key = form.getValues('domDetailerApiKey');

    if (!key) {
      toast.error('API key is required to check balance');
      return false;
    }

    setDomDetailer((prev) => ({ ...prev, isChecking: true }));

    try {
      const credits = await checkDomDetailerCredits(key);
      const balance = credits;

      setDomDetailer((prev) => ({
        ...prev,
        currentBalance: balance,
        isChecking: false,
      }));

      const minBalance = form.getValues('domDetailerMinBalance');
      if (balance < minBalance) {
        toast.error(
          `Your DOM Detailer credits (${formatNumber(balance)}) is below the minimum required (${formatNumber(minBalance)})`,
        );
        return false;
      } else {
        toast.success(`DOM Detailer credits: ${formatNumber(balance)}`);
        return true;
      }
    } catch (error) {
      setDomDetailer((prev) => ({ ...prev, isChecking: false }));
      toast.error(`Failed to check DOM Detailer credits`, {
        description: error instanceof Error ? error.message : 'Unknown error',
      });
      return false;
    }
  };

  // Handle DataForSEO save button click
  const handleDataForSeoSave = async () => {
    // Check balance with the form values
    const success = await checkDataForSeoBalance();

    if (success) {
      setDataForSeo((prev) => ({
        ...prev,
        username: form.getValues('dataForSeoUsername'),
        password: form.getValues('dataForSeoPassword'),
        minBalanceRequired: form.getValues('dataForSeoMinBalance'),
        isConfigured: true,
      }));
      setDataForSeoOpen(false);
      toast.success('DataForSEO keys saved successfully');
      form.clearErrors('dataForSeoUsername');
    } else {
      form.setError('dataForSeoUsername', {
        type: 'manual',
        message: 'Invalid credentials or insufficient balance',
      });
    }
  };

  // Handle DOM Detailer save button click
  const handleDomDetailerSave = async () => {
    // Check balance with the form values
    const success = await checkDomDetailerBalance();

    if (success) {
      setDomDetailer((prev) => ({
        ...prev,
        key: form.getValues('domDetailerApiKey'),
        minBalanceRequired: form.getValues('domDetailerMinBalance'),
        isConfigured: true,
      }));
      setDomDetailerOpen(false);
      toast.success('DOM Detailer key saved successfully');
    } else {
      form.setError('domDetailerApiKey', {
        type: 'manual',
        message: 'Invalid API key or insufficient credits',
      });
    }
  };

  return (
    <Card className='w-full max-w-2xl'>
      <CardHeader>
        <CardDescription>
          {type === 'onboarding'
            ? "Let's get you set up with your account details and API keys."
            : 'Update your personal information and API keys.'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className='space-y-6'
          >
            <div className='grid grid-cols-2 gap-4'>
              <FormField
                control={form.control}
                name='firstName'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>First Name</FormLabel>
                    <FormControl>
                      <Input placeholder='John' {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='lastName'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Last Name</FormLabel>
                    <FormControl>
                      <Input placeholder='Doe' {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* DataForSEO Card */}
            <Card className='border-2 border-muted'>
              <CardHeader>
                <div className='flex items-center justify-between'>
                  <CardTitle className='text-lg'>DataForSEO API</CardTitle>
                  {dataForSeo.isConfigured && (
                    <Badge
                      variant='outline'
                      className='border-green-200 bg-green-50 text-green-700'
                    >
                      <Check className='mr-1 h-3 w-3' /> Configured
                    </Badge>
                  )}
                </div>
                <CardDescription>
                  We need these keys to search for keywords data, difficulty,
                  trends, and SERP analysis.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className='space-y-4'>
                  <div className='rounded-md bg-muted p-4'>
                    <h4 className='mb-2 font-medium'>
                      How to get DataForSEO API keys:
                    </h4>
                    <ol className='list-inside list-decimal space-y-2 text-sm text-muted-foreground'>
                      <li>
                        Visit{' '}
                        <a
                          href='https://app.dataforseo.com/register'
                          target='_blank'
                          rel='noopener noreferrer'
                          className='inline-flex items-center text-primary hover:underline'
                        >
                          DataForSEO Registration{' '}
                          <ExternalLink className='ml-1 h-3 w-3' />
                        </a>
                      </li>
                      <li>
                        Create an account and verify your email (you'll get a
                        free $1 credit on signup)
                      </li>
                      <li>
                        After logging in, go to{' '}
                        <a
                          href='https://app.dataforseo.com/users/getrows'
                          target='_blank'
                          rel='noopener noreferrer'
                          className='inline-flex items-center text-primary hover:underline'
                        >
                          Balance Top-up{' '}
                          <ExternalLink className='ml-1 h-3 w-3' />
                        </a>{' '}
                        to add funds (minimum recharge amount is $50)
                      </li>
                      <li>
                        To access your API credentials, visit{' '}
                        <a
                          href='https://app.dataforseo.com/api-access'
                          target='_blank'
                          rel='noopener noreferrer'
                          className='inline-flex items-center text-primary hover:underline'
                        >
                          API Access Page{' '}
                          <ExternalLink className='ml-1 h-3 w-3' />
                        </a>
                      </li>
                      <li>
                        Copy your username and password from the API Access page
                      </li>
                    </ol>
                  </div>

                  {dataForSeo.isConfigured && (
                    <div className='flex items-center justify-between'>
                      <div>
                        <p className='text-sm font-medium'>
                          Minimum Balance Required:
                        </p>
                        <p className='text-sm text-muted-foreground'>
                          ${dataForSeo.minBalanceRequired}
                        </p>
                      </div>

                      {dataForSeo.currentBalance !== null && (
                        <div className='text-right'>
                          <p className='text-sm font-medium'>
                            Current Balance:
                          </p>
                          <p
                            className={`text-sm font-semibold ${dataForSeo.currentBalance < dataForSeo.minBalanceRequired ? 'text-destructive' : 'text-green-600'}`}
                          >
                            {formatCurrency(dataForSeo.currentBalance, 4)}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {dataforseoErrors.map(
                  (error, index) =>
                    error?.message && (
                      <p key={index} className='py-1 text-sm text-destructive'>
                        {error.message}
                      </p>
                    ),
                )}
              </CardContent>
              <CardFooter className='flex justify-between'>
                <Dialog open={dataForSeoOpen} onOpenChange={setDataForSeoOpen}>
                  <DialogTrigger asChild>
                    <Button
                      variant={dataForSeo.isConfigured ? 'outline' : 'default'}
                    >
                      {dataForSeo.isConfigured ? 'Update Keys' : 'Add Keys'}
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>DataForSEO API Configuration</DialogTitle>
                      <DialogDescription>
                        Enter your DataForSEO API credentials and minimum
                        balance requirement.
                      </DialogDescription>
                    </DialogHeader>

                    <div className='space-y-4 py-4'>
                      <FormField
                        control={form.control}
                        name='dataForSeoUsername'
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Username</FormLabel>
                            <FormControl>
                              <Input
                                placeholder='Your DataForSEO username'
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <ControlledPasswordInput
                        name='dataForSeoPassword'
                        label='Password'
                        placeholder='Your DataForSEO password'
                      />

                      <FormField
                        control={form.control}
                        name='dataForSeoMinBalance'
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Minimum Balance Required ($)</FormLabel>
                            <FormControl>
                              <Input
                                type='number'
                                min={-1}
                                step={0.01}
                                {...field}
                                onChange={(e) =>
                                  field.onChange(
                                    Number.parseFloat(e.target.value),
                                  )
                                }
                              />
                            </FormControl>
                            <FormDescription>
                              Set the minimum balance required to use the API
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <DialogFooter className='mt-4'>
                        <Button
                          type='button'
                          variant='outline'
                          onClick={() => setDataForSeoOpen(false)}
                        >
                          Cancel
                        </Button>
                        <Button
                          type='button'
                          onClick={handleDataForSeoSave}
                          isLoading={dataForSeo.isChecking}
                        >
                          Save
                        </Button>
                      </DialogFooter>
                    </div>
                  </DialogContent>
                </Dialog>

                {dataForSeo.isConfigured && (
                  <Button
                    variant='secondary'
                    onClick={checkDataForSeoBalance}
                    isLoading={dataForSeo.isChecking}
                  >
                    Check Balance
                  </Button>
                )}
              </CardFooter>
            </Card>

            {/* DOM Detailer Card */}
            <Card className='border-2 border-muted'>
              <CardHeader>
                <div className='flex items-center justify-between'>
                  <CardTitle className='text-lg'>DOM Detailer API</CardTitle>
                  {domDetailer.isConfigured && (
                    <Badge
                      variant='outline'
                      className='border-green-200 bg-green-50 text-green-700'
                    >
                      <Check className='mr-1 h-3 w-3' /> Configured
                    </Badge>
                  )}
                </div>
                <CardDescription>
                  We need this key to search for the detailed analysis of the
                  SERP domains.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className='space-y-4'>
                  <div className='rounded-md bg-muted p-4'>
                    <h4 className='mb-2 font-medium'>
                      How to get DOM Detailer API key:
                    </h4>
                    <ol className='list-inside list-decimal space-y-2 text-sm text-muted-foreground'>
                      <li>
                        Visit{' '}
                        <a
                          href='https://pbl-soft.com/member/signup'
                          target='_blank'
                          rel='noopener noreferrer'
                          className='inline-flex items-center text-primary hover:underline'
                        >
                          PBL-Soft Signup{' '}
                          <ExternalLink className='ml-1 h-3 w-3' />
                        </a>{' '}
                        to create an account
                      </li>
                      <li>
                        Purchase a credits plan - the 25k credit plan costs $34
                        and should be sufficient
                      </li>
                      <li>
                        After logging in, access your API key from{' '}
                        <a
                          href='https://pbl-soft.com/member/member'
                          target='_blank'
                          rel='noopener noreferrer'
                          className='inline-flex items-center text-primary hover:underline'
                        >
                          Member Dashboard{' '}
                          <ExternalLink className='ml-1 h-3 w-3' />
                        </a>
                      </li>
                      <li>
                        Copy your API key from the dashboard and paste it here
                      </li>
                    </ol>
                  </div>

                  {domDetailer.isConfigured && (
                    <div className='flex items-center justify-between'>
                      <div>
                        <p className='text-sm font-medium'>
                          Minimum Credits Required:
                        </p>
                        <p className='text-sm text-muted-foreground'>
                          {formatNumber(domDetailer.minBalanceRequired)}
                        </p>
                      </div>

                      {domDetailer.currentBalance !== null && (
                        <div className='text-right'>
                          <p className='text-sm font-medium'>
                            Current Credits:
                          </p>
                          <p
                            className={`text-sm font-semibold ${domDetailer.currentBalance < domDetailer.minBalanceRequired ? 'text-destructive' : 'text-green-600'}`}
                          >
                            {formatNumber(domDetailer.currentBalance)}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {domdetailerErrors.map(
                    (error, index) =>
                      error?.message && (
                        <p
                          key={index}
                          className='py-1 text-sm text-destructive'
                        >
                          {error.message}
                        </p>
                      ),
                  )}
                </div>
              </CardContent>
              <CardFooter className='flex justify-between'>
                <Dialog
                  open={domDetailerOpen}
                  onOpenChange={setDomDetailerOpen}
                >
                  <DialogTrigger asChild>
                    <Button
                      variant={domDetailer.isConfigured ? 'outline' : 'default'}
                    >
                      {domDetailer.isConfigured ? 'Update Key' : 'Add Key'}
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>DOM Detailer API Configuration</DialogTitle>
                      <DialogDescription>
                        Enter your DOM Detailer API key and minimum credits
                        requirement.
                      </DialogDescription>
                    </DialogHeader>

                    <div className='space-y-4 py-4'>
                      <FormField
                        control={form.control}
                        name='domDetailerApiKey'
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>API Key</FormLabel>
                            <FormControl>
                              <Input
                                placeholder='Your DOM Detailer API key'
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name='domDetailerMinBalance'
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Minimum Credits Required</FormLabel>
                            <FormControl>
                              <Input
                                type='number'
                                min='0'
                                step='1'
                                {...field}
                                onChange={(e) =>
                                  field.onChange(
                                    Number.parseFloat(e.target.value),
                                  )
                                }
                              />
                            </FormControl>
                            <FormDescription>
                              Set the minimum credits required to use the API
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <DialogFooter className='mt-4'>
                        <Button
                          type='button'
                          variant='outline'
                          onClick={() => setDomDetailerOpen(false)}
                        >
                          Cancel
                        </Button>
                        <Button
                          type='button'
                          onClick={handleDomDetailerSave}
                          isLoading={domDetailer.isChecking}
                        >
                          Save
                        </Button>
                      </DialogFooter>
                    </div>
                  </DialogContent>
                </Dialog>

                {domDetailer.isConfigured && (
                  <Button
                    variant='secondary'
                    onClick={checkDomDetailerBalance}
                    isLoading={domDetailer.isChecking}
                  >
                    Check Balance
                  </Button>
                )}
              </CardFooter>
            </Card>

            <Button
              type='submit'
              className='w-full'
              isLoading={updateUserAction.isPending}
            >
              {type === 'onboarding' ? 'Complete Onboarding' : 'Save'}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
