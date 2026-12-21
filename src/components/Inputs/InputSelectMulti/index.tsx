/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import Select, {
  type ActionMeta,
  type GroupBase,
  type MultiValue,
  type OptionsOrGroups,
  components
} from 'react-select';
import { FaCaretDown } from 'react-icons/fa';
// import {
//   SelectMultiStyles,
//   SelectMultiStylesWithoutGreen,
// } from '@assets/styles/ReactSelectStyles';
import type { Dropdown } from '@/shared/models/domain/Select';
import { SelectStyles } from '@/styles/SelectStyles';
import { Container } from './styles';


interface InputSelectMultiProps {
  selecteds?: Dropdown[];
  options: Dropdown[];
  invalid?: boolean;
  success?: boolean;
  disabled?: boolean;
  searchable?: boolean;
  classWrapper?: string;
  className?: string;
  label?: string;
  name?: string;
  id?: string;
  placeholder?: string;
  disableSuccesBorderColor?: boolean;
  menuPortalTarget?: HTMLElement;
  menuShouldBlockScroll?: boolean;
  errorText?: string;
  fit?: boolean;
  // onChange?: (selecteds: Dropdown[]) => void;
  onChange?: ((newValue: MultiValue<Dropdown>, actionMeta: ActionMeta<Dropdown>) => void) | undefined
  onBlur?: () => void;
  onFocus?: () => void;
  loadOptions?: (
    inputValue: string,
    callback: (options: OptionsOrGroups<Dropdown, GroupBase<Dropdown>>) => void
  ) => void;
}

const InputSelectMulti: React.FC<InputSelectMultiProps> = ({
  selecteds = null,
  options,
  disabled,
  searchable,
  label,
  name,
  id,
  placeholder,
  classWrapper = "",
  className,
  menuShouldBlockScroll = false,
  menuPortalTarget = document.body,
  errorText,
  fit,
  onChange,
  onBlur,
  onFocus,
}) => {
  
  const DropdownIndicator = (props: any) => {
    return (
      <components.DropdownIndicator {...props}>
        <FaCaretDown />
      </components.DropdownIndicator>
    );
  };

  return (
    <Container className={classWrapper}>
      {label && (
        <label
          htmlFor={id || name}
          className={errorText ? 'invalid' : ''}
        >
          {label}
        </label>
      )}
      <Select
        inputId={id || name}
        name={name}
        aria-labelledby={id || name}
        isMulti
        isClearable={true}
        value={selecteds}
        options={options}
        getOptionValue={(option: Dropdown) => option?.id || ""}
        getOptionLabel={(option: Dropdown) => option.name || ""}
        styles={{
          ...SelectStyles,
          control: (styles) => ({
              ...styles,
              borderColor: errorText ? 'red !important' : '#000',
              minHeight: '46px',
              width: '100%',
          }),
          menu: (base) => ({
            ...base,
            width: '100%',
          }),
          menuList: (base) => ({
            ...base,
            width: '100%',
            overflowX: 'hidden',
          }),
          option: (base) => ({
            ...base,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }),
        }}
        onChange={onChange}
        onBlur={onBlur}
        onFocus={onFocus}
        isDisabled={disabled}
        isSearchable={searchable}
        menuPortalTarget={menuPortalTarget} // ex. menuPortalTarget={document.querySelector('#hookform') as HTMLElement}
        menuShouldBlockScroll={menuShouldBlockScroll}
        placeholder={placeholder ?? 'Select'}
        className={className}
        components={{ DropdownIndicator }}
      />
      {!fit && (
        <small role="alert">
          {`${errorText != null ? errorText : ""}`}
        </small>
      )}
    </Container>
  );
};

export default InputSelectMulti;
