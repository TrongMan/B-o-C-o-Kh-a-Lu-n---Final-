import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ProcessStepService } from '../../../../core/services/process-step.service';
import { StageType } from '../../../../core/models/process-step.model';

@Component({
  selector: 'app-process-step-edit', // [ĐÃ SỬA]
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './process-step-edit.component.html', // [ĐÃ SỬA]: Trỏ đúng file HTML
  styleUrls: ['./process-step-edit.component.scss']  // [ĐÃ SỬA]: Trỏ đúng file SCSS
})
export class ProcessStepEditComponent implements OnInit { // [ĐÃ SỬA TÊN CLASS]
  form!: FormGroup;
  isEdit = false;
  stepId!: number;
  batchId!: number;

  stageTypes = Object.values(StageType);

  constructor(
    private fb: FormBuilder,
    private stepService: ProcessStepService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      if (params['batchId']) {
        this.batchId = +params['batchId'];
      }
    });

    this.form = this.fb.group({
      stepName: ['', Validators.required],
      stepOrder: [1, [Validators.required, Validators.min(1)]],
      description: [''],
      
      stageType: ['PROCESSING'],
      locationCoordinates: [''],
      transportInfo: [''],
      responsiblePerson: [''],
      
      startedAt: [''],
      finishedAt: ['']
    });

    const id = this.route.snapshot.params['id'];
    if (id) {
      this.isEdit = true;
      this.stepId = +id;
      this.loadStep(id);
    }
  }

  loadStep(id: number) {
    this.stepService.getOne(id).subscribe(data => {
      this.form.patchValue(data);
      if (data.batchId) this.batchId = data.batchId;
    });
  }

  submit() {
    if (this.form.invalid) return;
    
    const data = {
      ...this.form.value,
      batchId: this.batchId
    };

    if (this.isEdit) {
      this.stepService.update(this.stepId, data).subscribe({
        next: () => this.goBack(),
        error: (err) => alert('Lỗi: ' + err.message)
      });
    } else {
      if (!this.batchId) {
        alert('Lỗi: Không xác định được Lô hàng (Thiếu batchId)');
        return;
      }
      this.stepService.create(data).subscribe({
        next: () => this.goBack(),
        error: (err) => alert('Lỗi: ' + err.message)
      });
    }
  }

  goBack() {
    // Điều hướng về danh sách lô hàng (hoặc trang chi tiết nếu có)
    this.router.navigate(['/dashboard/batches']); 
  }
}