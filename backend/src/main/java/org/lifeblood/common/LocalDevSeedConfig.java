package org.lifeblood.common;

import org.lifeblood.auth.AuthRepositories;
import org.lifeblood.auth.Role;
import org.lifeblood.auth.User;
import org.lifeblood.auth.UserPreference;
import org.lifeblood.auth.UserRepository;
import org.lifeblood.awareness.AwarenessEntities;
import org.lifeblood.awareness.AwarenessRepositories;
import org.lifeblood.community.CommunityEntities;
import org.lifeblood.community.CommunityRepositories;
import org.lifeblood.donor.DonorProfile;
import org.lifeblood.donor.DonorRepositories;
import org.lifeblood.institution.InstitutionEntities;
import org.lifeblood.institution.InstitutionRepositories;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.Instant;
import java.time.LocalDate;

/**
 * Local development ONLY demo seed data. Clearly labeled [DEMO] and never active in mysql/production profile.
 */
@Configuration
@Profile("local")
public class LocalDevSeedConfig {

    @Bean
    CommandLineRunner seedLocalDemoData(
            UserRepository userRepo,
            AuthRepositories.RoleRepository roleRepo,
            AuthRepositories.UserPreferenceRepository prefRepo,
            DonorRepositories.DonorProfileRepository donorRepo,
            InstitutionRepositories.HospitalRepository hospitalRepo,
            InstitutionRepositories.BloodBankRepository bankRepo,
            InstitutionRepositories.BloodInventoryRepository invRepo,
            CommunityRepositories.NgoRepository ngoRepo,
            AwarenessRepositories.AwarenessContentRepository contentRepo,
            AwarenessRepositories.EducationalQuizRepository quizRepo,
            AwarenessRepositories.AppreciationWallRepository wallRepo,
            PasswordEncoder encoder) {
        return args -> {
            if (userRepo.count() > 0) return;

            User admin = createUser(userRepo, roleRepo, prefRepo, encoder,
                    "[DEMO] Platform Admin", "9000000001", "admin@lifeblood.local", "AdminPass!123",
                    "Hyderabad", "Hyderabad", "500001", "SUPER_ADMIN");
            User hospUser = createUser(userRepo, roleRepo, prefRepo, encoder,
                    "[DEMO] Gandhi Hospital Coordinator", "9000000002", "hospital@lifeblood.local", "HospPass!123",
                    "Hyderabad", "Hyderabad", "500003", "HOSPITAL");
            User bankUser = createUser(userRepo, roleRepo, prefRepo, encoder,
                    "[DEMO] Red Cross Blood Bank Officer", "9000000003", "bank@lifeblood.local", "BankPass!123",
                    "Hyderabad", "Hyderabad", "500004", "BLOOD_BANK");
            User donorUser = createUser(userRepo, roleRepo, prefRepo, encoder,
                    "[DEMO] Ravi Kumar (Night Donor)", "9000000004", "donor@lifeblood.local", "DonorPass!123",
                    "Hyderabad", "Hyderabad", "500016", "DONOR");
            createUser(userRepo, roleRepo, prefRepo, encoder,
                    "[DEMO] Sita Devi (Caregiver)", "9000000005", "seeker@lifeblood.local", "SeekerPass!123",
                    "Vijayawada", "Krishna", "520001", "SEEKER");

            DonorProfile dp = new DonorProfile();
            dp.setUserId(donorUser.getId());
            dp.setBloodGroup("O_POS");
            dp.setRhFactor("POSITIVE");
            dp.setAvailabilityStatus("AVAILABLE");
            dp.setNightAvailabilityEnabled(true);
            dp.setNightStartTime("23:00");
            dp.setNightEndTime("07:00");
            dp.setPreferredDonationLocation("[DEMO] Gandhi General Hospital");
            dp.setDonorVerified(true);
            dp.setConsentGranted(true);
            dp.setLatitude(17.4239);
            dp.setLongitude(78.5030);
            dp.setReferralCode("LB-DEMO-OPOS");
            donorRepo.save(dp);

            InstitutionEntities.Hospital hosp = new InstitutionEntities.Hospital();
            hosp.setOwnerUserId(hospUser.getId());
            hosp.setName("[DEMO] Gandhi Government General Hospital");
            hosp.setRegistrationNumber("TG-GOV-HOSP-001");
            hosp.setVerificationStatus("VERIFIED");
            hosp.setVerifiedByUserId(admin.getId());
            hosp.setVerifiedAt(Instant.now());
            hosp.setAddress("Musheerabad Main Rd, Secunderabad");
            hosp.setCity("Hyderabad");
            hosp.setDistrict("Hyderabad");
            hosp.setState("Telangana");
            hosp.setPinCode("500003");
            hosp.setLatitude(17.4241);
            hosp.setLongitude(78.5036);
            hosp.setEmergencyPhone("040-27505566");
            hosp.setGovernment(true);
            hospitalRepo.save(hosp);

            InstitutionEntities.BloodBank bank = new InstitutionEntities.BloodBank();
            bank.setOwnerUserId(bankUser.getId());
            bank.setName("[DEMO] Indian Red Cross Society Blood Bank");
            bank.setLicenseNumber("LIC-TS-BB-101");
            bank.setVerificationStatus("VERIFIED");
            bank.setVerifiedByUserId(admin.getId());
            bank.setVerifiedAt(Instant.now());
            bank.setGovernment(false);
            bank.setAddress("Vidyanagar, Hyderabad");
            bank.setCity("Hyderabad");
            bank.setDistrict("Hyderabad");
            bank.setState("Telangana");
            bank.setPinCode("500044");
            bank.setLatitude(17.4065);
            bank.setLongitude(78.5112);
            bank.setContactPhone("040-27633087");
            bank.setLastStockConfirmedAt(Instant.now());
            bank = bankRepo.save(bank);

            InstitutionEntities.BloodInventory bag = new InstitutionEntities.BloodInventory();
            bag.setBloodBankId(bank.getId());
            bag.setBagCode("DEMO-BAG-OPOS-01");
            bag.setQrPayload("LIFEBLOOD-BAG|" + bank.getId() + "|DEMO-BAG-OPOS-01");
            bag.setBloodGroup("O_POS");
            bag.setComponentCode("WHOLE_BLOOD");
            bag.setUnitsAvailable(2);
            bag.setCollectedAt(LocalDate.now().minusDays(3));
            bag.setExpiresAt(LocalDate.now().plusDays(32));
            bag.setConfirmedByUserId(bankUser.getId());
            invRepo.save(bag);

            CommunityEntities.Ngo ngo = new CommunityEntities.Ngo();
            ngo.setName("[DEMO] Humanity Youth Blood Volunteers");
            ngo.setRegistrationId("NGO-TS-2026-01");
            ngo.setVerificationStatus("VERIFIED");
            ngo.setVerifiedByUserId(admin.getId());
            ngo.setDistrict("Hyderabad");
            ngo.setState("Telangana");
            ngo.setContactPhone("9000000099");
            ngo.setFocusArea("Rural & Night Emergency Support");
            ngoRepo.save(ngo);

            AwarenessEntities.AwarenessContent c1 = new AwarenessEntities.AwarenessContent();
            c1.setContentType("MYTH_FACT");
            c1.setLanguageCode("en");
            c1.setTitle("Myth vs Fact: Does donating blood make you weak?");
            c1.setSummary("Healthy donors replenish fluid volume within 24-48 hours.");
            c1.setBody("Fact: Your body replaces plasma within 48 hours and red blood cells over a few weeks. Qualified staff check hemoglobin before every donation.");
            c1.setEventDate(LocalDate.of(2026, 6, 14));
            contentRepo.save(c1);

            AwarenessEntities.AwarenessContent c2 = new AwarenessEntities.AwarenessContent();
            c2.setContentType("CALENDAR_DAY");
            c2.setLanguageCode("en");
            c2.setTitle("World Blood Donor Day & National Voluntary Blood Donation Day");
            c2.setSummary("June 14 (World) & October 1 (India National Voluntary Blood Donation Day).");
            c2.setBody("Join voluntary awareness drives and remember: No Money, Only Humanity.");
            c2.setEventDate(LocalDate.of(2026, 10, 1));
            contentRepo.save(c2);

            AwarenessEntities.EducationalQuiz q1 = new AwarenessEntities.EducationalQuiz();
            q1.setLanguageCode("en");
            q1.setQuestion("Who decides whether a person is medically eligible to donate blood?");
            q1.setOptionA("An automated mobile app");
            q1.setOptionB("Qualified medical professionals at the donation center");
            q1.setOptionC("Social media posts");
            q1.setOptionD("Friends only");
            q1.setCorrectOption("B");
            q1.setExplanation("Medical eligibility must always be screened and determined by qualified healthcare professionals.");
            quizRepo.save(q1);

            AwarenessEntities.AppreciationWall w1 = new AwarenessEntities.AppreciationWall();
            w1.setDonorDisplayName("[DEMO] Ravi K.");
            w1.setDistrict("Hyderabad");
            w1.setStoryTitle("Midnight Voluntary Coordination");
            w1.setStoryText("Voluntarily responded during the 11 PM - 7 AM night window with zero financial expectation.");
            wallRepo.save(w1);
        };
    }

    private User createUser(
            UserRepository userRepo,
            AuthRepositories.RoleRepository roleRepo,
            AuthRepositories.UserPreferenceRepository prefRepo,
            PasswordEncoder encoder,
            String name, String phone, String email, String rawPass,
            String city, String district, String pin, String roleCode) {
        User u = new User();
        u.setFullName(name);
        u.setPhone(phone);
        u.setEmail(email);
        u.setPasswordHash(encoder.encode(rawPass));
        u.setCity(city);
        u.setDistrict(district);
        u.setPinCode(pin);
        u.setPhoneVerified(true);
        Role r = roleRepo.findByCode(roleCode).orElseThrow();
        u.getRoles().add(r);
        u = userRepo.save(u);

        UserPreference p = new UserPreference();
        p.setUserId(u.getId());
        p.setLanguageCode("te");
        p.setAppMode("NORMAL");
        prefRepo.save(p);
        return u;
    }
}
