package com.craveops.service;

import com.craveops.dto.AddressDto;
import com.craveops.entity.Address;
import com.craveops.entity.User;
import com.craveops.exception.ResourceNotFoundException;
import com.craveops.repository.AddressRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AddressService {

    private final AddressRepository addressRepository;
    private final UserService userService;

    public AddressService(AddressRepository addressRepository, UserService userService) {
        this.addressRepository = addressRepository;
        this.userService = userService;
    }

    @Transactional(readOnly = true)
    public List<AddressDto> getMyAddresses(Long userId) {
        return addressRepository.findByUserIdOrderByIsDefaultDescCreatedAtDesc(userId)
                .stream()
                .map(AddressDto::from)
                .toList();
    }

    @Transactional
    public AddressDto createAddress(Long userId, AddressDto dto) {
        User user = userService.getEntityById(userId);
        List<Address> existing = addressRepository.findByUserIdOrderByIsDefaultDescCreatedAtDesc(userId);
        boolean makeDefault = Boolean.TRUE.equals(dto.isDefault()) || existing.isEmpty();

        if (makeDefault) {
            clearDefaults(existing);
        }

        Address address = new Address();
        address.setUser(user);
        applyFields(address, dto, makeDefault);
        return AddressDto.from(addressRepository.save(address));
    }

    @Transactional
    public AddressDto updateAddress(Long userId, Long addressId, AddressDto dto) {
        Address address = addressRepository.findByIdAndUserId(addressId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Address not found."));

        boolean makeDefault = Boolean.TRUE.equals(dto.isDefault());
        if (makeDefault) {
            clearDefaults(addressRepository.findByUserIdOrderByIsDefaultDescCreatedAtDesc(userId));
        }

        applyFields(address, dto, makeDefault || Boolean.TRUE.equals(address.getIsDefault()));
        return AddressDto.from(addressRepository.save(address));
    }

    @Transactional
    public void deleteAddress(Long userId, Long addressId) {
        Address address = addressRepository.findByIdAndUserId(addressId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Address not found."));
        boolean wasDefault = Boolean.TRUE.equals(address.getIsDefault());
        addressRepository.delete(address);
        if (wasDefault) {
            List<Address> remaining = addressRepository.findByUserIdOrderByIsDefaultDescCreatedAtDesc(userId);
            if (!remaining.isEmpty()) {
                remaining.get(0).setIsDefault(Boolean.TRUE);
                addressRepository.save(remaining.get(0));
            }
        }
    }

    private void clearDefaults(List<Address> addresses) {
        for (Address a : addresses) {
            if (Boolean.TRUE.equals(a.getIsDefault())) {
                a.setIsDefault(Boolean.FALSE);
                addressRepository.save(a);
            }
        }
    }

    private void applyFields(Address address, AddressDto dto, boolean isDefault) {
        address.setLabel(dto.label().trim());
        address.setRecipientName(dto.recipientName().trim());
        address.setPhone(trimOrNull(dto.phone()));
        address.setAddressLine1(dto.addressLine1().trim());
        address.setAddressLine2(trimOrNull(dto.addressLine2()));
        address.setCity(dto.city().trim());
        address.setState(trimOrNull(dto.state()));
        address.setPostalCode(trimOrNull(dto.postalCode()));
        address.setDeliveryInstructions(trimOrNull(dto.deliveryInstructions()));
        address.setIsDefault(isDefault);
    }

    private String trimOrNull(String val) {
        if (val == null || val.trim().isEmpty()) return null;
        return val.trim();
    }
}
