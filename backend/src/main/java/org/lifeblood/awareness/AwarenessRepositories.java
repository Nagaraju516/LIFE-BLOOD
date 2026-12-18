package org.lifeblood.awareness;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AwarenessRepositories {
    interface AwarenessContentRepository extends JpaRepository<AwarenessEntities.AwarenessContent, Long> {
        List<AwarenessEntities.AwarenessContent> findByPublishedTrueOrderByEventDateAsc();
    }

    interface EducationalQuizRepository extends JpaRepository<AwarenessEntities.EducationalQuiz, Long> {}

    interface HelplineDirectoryRepository extends JpaRepository<AwarenessEntities.HelplineDirectory, Long> {
        List<AwarenessEntities.HelplineDirectory> findByVerifiedTrueOrderByIdAsc();
    }

    interface AppreciationWallRepository extends JpaRepository<AwarenessEntities.AppreciationWall, Long> {
        List<AwarenessEntities.AppreciationWall> findByApprovedTrueOrderByCreatedAtDesc();
    }
}
