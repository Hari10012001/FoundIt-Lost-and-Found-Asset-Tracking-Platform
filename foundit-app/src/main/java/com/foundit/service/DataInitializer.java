package com.foundit.service;

import com.foundit.entity.*;
import com.foundit.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.env.Environment;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {
    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final LostItemRepository lostItemRepository;
    private final FoundItemRepository foundItemRepository;
    private final ClaimRepository claimRepository;
    private final AuthService authService;
    private final Environment environment;

    @Override
    public void run(String... args) {
        if (categoryRepository.count() > 0) {
            return;
        }

        Category electronics = categoryRepository.save(Category.builder().name("Electronics").description("Devices and accessories").active(true).build());
        Category documents = categoryRepository.save(Category.builder().name("Documents").description("Cards and papers").active(true).build());
        Category personal = categoryRepository.save(Category.builder().name("Personal").description("Wallets and bottles").active(true).build());
        Category academic = categoryRepository.save(Category.builder().name("Academic").description("Books and calculators").active(true).build());

        String adminPassword = environment.getProperty("FOUNDIT_SEED_ADMIN_PASSWORD", "Admin@123");
        String userPassword = environment.getProperty("FOUNDIT_SEED_USER_PASSWORD", "User@123");
        User admin = authService.register(new com.foundit.dto.RegisterRequest("Admin Officer", "admin@foundit.local", null, adminPassword, "ADMIN"));
        User user = authService.register(new com.foundit.dto.RegisterRequest("Harish Kumar", "harish@foundit.local", "+91 98765 43210", userPassword, "USER"));

        LostItem lost1 = lostItemRepository.save(LostItem.builder()
                .owner(user)
                .category(electronics)
                .title("Black Dell Laptop Bag")
                .description("Black laptop bag with charger pouch and notebook.")
                .location("Library reading hall")
                .lostDate(LocalDate.now().minusDays(2))
                .status("Reported")
                .contactInfo("Contact through FoundIt")
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build());

        foundItemRepository.save(FoundItem.builder()
                .owner(admin)
                .category(documents)
                .title("Blue ID Card Holder")
                .description("Blue plastic ID holder with library card.")
                .foundLocation("Cafeteria entrance")
                .foundDate(LocalDate.now().minusDays(3))
                .status("Available")
                .holdingPlace("Security desk")
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build());

        claimRepository.save(Claim.builder()
                .claimant(user)
                .itemType("LOST")
                .itemId(lost1.getId())
                .claimantName("Harish Kumar")
                .claimantEmail("harish@foundit.local")
                .proofText("The bag contains a blue notebook and charger.")
                .status("PENDING")
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build());
    }
}
