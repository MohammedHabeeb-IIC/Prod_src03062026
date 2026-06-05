import React, { useState } from 'react';
import Select from 'react-select';

const MutipleSearch = () => {
  const [selectedNames, setSelectedNames] = useState([]);
  const [searchTerms, setSearchTerms] = useState({
    city: '',
    email: ''
  });

  const data = [
    { id: 1, name: 'John', city: 'New York', email: 'john@example.com' },
    { id: 2, name: 'Raju', city: 'Mumbai', email: 'raju@example.com' },
    { id: 3, name: 'Emily', city: 'Chicago', email: 'emily@example.com' },
    { id: 4, name: 'John', city: 'Chicago', email: 'john@example.com' },
  ];

  const nameOptions = data.map(item => ({
    value: item.name,
    label: item.name
  }));

  const handleSelectChange = (selectedOptions) => {
    setSelectedNames(selectedOptions || []);
  };

  const handleSearchChange = (e) => {
    const { name, value } = e.target;
    setSearchTerms((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const filteredData = data.filter((item) => {
    const nameMatch =
      selectedNames.length === 0 ||
      selectedNames.some(option => item.name.toLowerCase() === option.value.toLowerCase());

    const cityMatch = item.city.toLowerCase().includes(searchTerms.city.toLowerCase());
    const emailMatch = item.email.toLowerCase().includes(searchTerms.email.toLowerCase());

    return nameMatch && cityMatch && emailMatch;
  });

  return (
    <div style={{ padding: '20px' }}>
      <h2>Employee Table with Autocomplete Multi-Select</h2>

      <div style={{ width: '300px', marginBottom: '20px' }}>
        <Select
          isMulti
          options={nameOptions}
          value={selectedNames}
          onChange={handleSelectChange}
          placeholder="Select Names..."
        />
      </div>

      <div style={{ marginBottom: '20px' }}>
        <input
          type="text"
          name="city"
          value={searchTerms.city}
          onChange={handleSearchChange}
          placeholder="Search City"
        />
        <input
          type="text"
          name="email"
          value={searchTerms.email}
          onChange={handleSearchChange}
          placeholder="Search Email"
          style={{ marginLeft: '10px' }}
        />
      </div>

      <table border="1" cellPadding="10" style={{ width: '100%' }}>
        <thead>
          <tr>
            <th>Name</th>
            <th>City</th>
            <th>Email</th>
          </tr>
        </thead>
        <tbody>
          {filteredData.length > 0 ? (
            filteredData.map((row) => (
              <tr key={row.id}>
                <td>{row.name}</td>
                <td>{row.city}</td>
                <td>{row.email}</td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="3" style={{ textAlign: 'center' }}>No data found</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default MutipleSearch;


