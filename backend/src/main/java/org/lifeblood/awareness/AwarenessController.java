package org.lifeblood.awareness;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/awareness")
public class AwarenessController {

    private final AwarenessRepositories.AwarenessContentRepository contentRepo;
    private final AwarenessRepositories.EducationalQuizRepository quizRepo;
    private final AwarenessRepositories.HelplineDirectoryRepository helplineRepo;
    private final AwarenessRepositories.AppreciationWallRepository wallRepo;

    public AwarenessController(
            AwarenessRepositories.AwarenessContentRepository contentRepo,
            AwarenessRepositories.EducationalQuizRepository quizRepo,
            AwarenessRepositories.HelplineDirectoryRepository helplineRepo,
            AwarenessRepositories.AppreciationWallRepository wallRepo) {
        this.contentRepo = contentRepo;
        this.quizRepo = quizRepo;
        this.helplineRepo = helplineRepo;
        this.wallRepo = wallRepo;
    }

    @GetMapping("/hub")
    public ResponseEntity<Map<String, Object>> hub() {
        return ResponseEntity.ok(Map.of(
                "content", contentRepo.findByPublishedTrueOrderByEventDateAsc(),
                "quizzes", quizRepo.findAll(),
                "helplines", helplineRepo.findByVerifiedTrueOrderByIdAsc(),
                "appreciationWall", wallRepo.findByApprovedTrueOrderByCreatedAtDesc()
        ));
    }

    @GetMapping("/helplines")
    public ResponseEntity<?> helplines() {
        return ResponseEntity.ok(helplineRepo.findByVerifiedTrueOrderByIdAsc());
    }
}
