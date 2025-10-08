import { useActionState, useState, useEffect } from 'react';
import supabase from './supabase-client';


function Form({ metrics, lastSelectedPerson, setLastSelectedPerson }) {
  const [selectedPerson, setSelectedPerson] = useState('');

  // Update local state when lastSelectedPerson or metrics change
  useEffect(() => {
    if (lastSelectedPerson) {
      setSelectedPerson(lastSelectedPerson);
    } else if (metrics.length > 0) {
      setSelectedPerson(metrics[0].name);
    }
  }, [lastSelectedPerson, metrics]);

  const [error, submitAction, isPending] = useActionState(
    async (previousState, formData) => {
      const newDeal = {
        name: selectedPerson, // Use the selected person from state
        value: formData.get('value'),
      };
      console.log(newDeal);
      
      // Update the last selected person
      setLastSelectedPerson(selectedPerson);
      
      const { error } = await supabase.from('sales_deals').insert(newDeal);
      if (error) {
        console.error('Error adding deal: ', error.message);
        return new Error('Failed to add deal');
      }

      return null;
    },
    null // Initial state
  );

  const generateOptions = () => {
    return metrics.map((metric) => (
      <option key={metric.name} value={metric.name}>
        {metric.name}
      </option>
    ));
  };

  return (
    <div className="add-form-container">
      <form
        action={submitAction}
        aria-label="Add new sales deal"
        aria-describedby="form-description"
      >
        <div id="form-description" className="sr-only">
          Use this form to add a new sales deal. Select a sales rep and enter
          the amount.
        </div>

        <label htmlFor="deal-name">
          Name:
          <select
            id="deal-name"
            name="name"
            value={selectedPerson}
            onChange={(e) => setSelectedPerson(e.target.value)}
            aria-required="true"
            aria-invalid={error ? 'true' : 'false'}
            disabled={isPending}
          >
            {generateOptions()}
          </select>
        </label>

        <label htmlFor="deal-value">
          Amount: $
          <input
            id="deal-value"
            type="number"
            name="value"
            defaultValue={0}
            className="amount-input"
            min="0"
            step="10"
            aria-required="true"
            aria-invalid={error ? 'true' : 'false'}
            aria-label="Deal amount in dollars"
            disabled={isPending}
          />
        </label>

        <button
          type="submit"
          disabled={isPending}
          aria-busy={isPending}
        >
          {isPending ? 'Adding...' : "Add Deal"}
        </button>
      </form>

      {error && (
        <div role='alert' className="error-message">
          {error.message}
        </div>
      )}
    </div>
  );
};

export default Form;
