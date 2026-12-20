import { to24HourParts } from '../utils';

interface Time24hInputProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  labelPrefix: string;
}

const HOURS_24 = Array.from({ length: 24 }, (_, index) =>
  String(index).padStart(2, '0'),
);

const MINUTES = Array.from({ length: 60 }, (_, index) =>
  String(index).padStart(2, '0'),
);

const Time24hInput = ({
  id,
  value,
  onChange,
  labelPrefix,
}: Time24hInputProps) => {
  const { hour, minute } = to24HourParts(value);

  return (
    <div className="time-24h-picker">
      <select
        id={id}
        className="form-control time-24h-select"
        aria-label={`${labelPrefix} - giờ`}
        value={hour}
        onChange={(event) => onChange(`${event.target.value}:${minute}`)}
      >
        {HOURS_24.map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </select>
      <span className="time-24h-separator" aria-hidden="true">
        :
      </span>
      <select
        className="form-control time-24h-select"
        aria-label={`${labelPrefix} - phút`}
        value={minute}
        onChange={(event) => onChange(`${hour}:${event.target.value}`)}
      >
        {MINUTES.map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </select>
    </div>
  );
};

export default Time24hInput;
