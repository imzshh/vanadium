/**
 * Created by benyue.liu on 2016/10/26.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import { Card, Modal, Input, Button, Select, Icon, message } from 'antd';

import IssueDescriptionBox from './IssueDescriptionBox';
import ModalControl from './ModalControl';

class IssueDescriptionFormModal extends Component {
    constructor(props) {
        super(props);
        this.state = {
            sections: [],
        };
    }

    render() {
        const { lang, visible } = this.props;
        const { sections } = this.state;
        return (
            <ModalControl
                maskClosable={false}
                title={lang.returnReason}
                visible={visible}
                onOk={this.handleSureReturnReasonSet.bind(this)}
                onCancel={this.handleCancelModal.bind(this)}
            >
                <IssueDescriptionBox
                    onChange={this.handleSetIssueDescriptionChange.bind(this)}
                    isEdit={true}
                    data={{ sections }}
                    style={{ height: '500px', overflow: 'auto' }}
                    textStyle="v-p-content-noForm"
                />
            </ModalControl>
        );
    }

    handleSetIssueDescriptionChange(data) {
        if (data) {
            this.setState({
                sections: data.sections || [],
            });
        }
    }

    handleSureReturnReasonSet() {
        const { onChange, onShowModal, lang } = this.props;
        const { sections } = this.state;
        if (!sections || !sections.length) {
            message.error(lang.returnReasonNotNull);
            return;
        }
        if (onChange) {
            onChange({ sections: sections });
        }
        if (onShowModal) {
            onShowModal(false);
        }
    }

    handleCancelModal() {
        const { onShowModal } = this.props;
        if (onShowModal) {
            onShowModal(false);
        }
    }
}

export default reduxUtility.connectComponent({
    component: IssueDescriptionFormModal,
    stateProps: ['lang'],
    actionProps: [],
});
