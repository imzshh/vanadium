import React, { Component } from 'react';
import ReactDOM from 'react-dom';
import * as reduxUtility from '../utilities/reduxUtility';

import ModalControl from '../components/ModalControl';
import { Modal, Button, Input, Form, message } from 'antd';
const FormItem = Form.Item;

class ImportReportTemplateModal extends Component {
    constructor(props) {
        super(props);
        this.state = {
            isImporting: false,
            reportName: '',
            hasFile: false,
        };
        this.$form = null;
    }

    render() {
        const { lang, visible, partId } = this.props;
        const { isImporting, reportName, hasFile } = this.state;

        const formItemLayout = {
            labelCol: { span: 8 },
            wrapperCol: { span: 12 },
        };

        const formBtnLayout = {
            wrapperCol: { span: 12, offset: 8 },
        };

        const actionUrl = `/import/report?name=${reportName}&targetId=${partId}&targetType=part&category=PartReport&callback=parent.__callback`;

        return (
            <ModalControl visible={visible} title={lang.importReport} footer={false} onCancel={this.handleCancelModal.bind(this)}>
                <div className="v-import-report-container">
                    <FormItem {...formItemLayout} label={lang.selectFile}>
                        <form method="post" ref="importReportForm" encType="multipart/form-data" target="importReportTarget" action={actionUrl}>
                            <Button type="primary" disabled={isImporting} className="v-position-relative">
                                {lang.selectFile}
                                <input type="file" name="file" className="v-upload-file" onChange={this.handleSureSelectReport.bind(this)} />
                            </Button>
                        </form>
                        <iframe name="importReportTarget" style={{ display: 'none' }}></iframe>
                    </FormItem>
                    <FormItem {...formItemLayout} label={lang.reportName}>
                        <Input value={reportName} disabled={!hasFile || isImporting} onChange={this.handleListenNameChange.bind(this)} />
                    </FormItem>
                    <FormItem {...formBtnLayout}>
                        <Button type="primary" loading={isImporting} disabled={isImporting || !hasFile} onClick={this.handleImportReportTemplate.bind(this)}>
                            {lang.lead}
                        </Button>
                    </FormItem>
                </div>
            </ModalControl>
        );
    }

    componentDidMount() {
        this.isMountedModal = true;
        window.__callback = (data) => {
            if (this.isMountedModal) {
                this.setState({
                    isImporting: false,
                });
                if (data && data.error) {
                    message.error(data.error);
                    return;
                }
                const $form = ReactDOM.findDOMNode(this.refs.importReportForm);
                $form && $form.reset();
                const { onFinished } = this.props;
                onFinished && onFinished();
            }
        };
    }

    componentWillReceiveProps(nextProps) {
        if (this.props.visible != nextProps.visible && nextProps.visible) {
            this.setState({
                hasFile: false,
            });
        }
    }

    componentWillUnmount() {
        this.isMountedModal = false;
    }

    handleListenNameChange(e) {
        this.setState({
            reportName: e.target.value,
        });
    }

    handleImportReportTemplate() {
        const { isImporting, hasFile } = this.state;
        if (isImporting || !hasFile) {
            return;
        }
        this.setState(
            {
                isImporting: true,
            },
            () => {
                const $form = ReactDOM.findDOMNode(this.refs.importReportForm);
                $form && $form.submit();
            },
        );
    }

    handleSureSelectReport(e) {
        if (e && e.target && e.target.files[0]) {
            let fileName = e.target.files[0].name;
            if (fileName) {
                let lastIndex = fileName.lastIndexOf('.');
                if (lastIndex) {
                    fileName = fileName.slice(0, lastIndex);
                }
            }
            this.setState({
                hasFile: true,
                reportName: fileName,
            });
        }
    }

    handleCancelModal() {
        const $form = ReactDOM.findDOMNode(this.refs.importReportForm);
        $form && $form.reset();
        const { onCancel } = this.props;
        onCancel && onCancel();
    }
}

export default reduxUtility.connectComponent({
    component: ImportReportTemplateModal,
    stateProps: ['lang'],
    actionProps: [],
});
