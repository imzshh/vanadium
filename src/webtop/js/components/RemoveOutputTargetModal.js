import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import { Modal, Button } from 'antd';
import * as outputApi from "../apis/outputApi";

class RemoveOutputTargetModal extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            data: [],
            modalRandom: 0,
            removeModalVisible: false,
            targetId: -1,
            handleListTargets: {}
        };
    }

    handleOk() {
        outputApi.RemoveTarget(this.state.targetId).then(x => {
            this.setState({
                visible: false,
            });
            this.state.handleListTargets();
        });
    };

    handleCancel() {
        this.setState({
            visible: false,
        });
    }

    componentWillReceiveProps(newProps) {
        this.setState({
            visible: newProps.visible,
            targetId: newProps.targetId,
            handleListTargets: newProps.handleListTargets
        });
    }

    render() {
        return (
            <div>
                <Modal
                    title="确认框"
                    visible={this.state.visible}
                    onOk={this.handleOk.bind(this)}
                    onCancel={this.handleCancel.bind(this)}
                >
                    <p style={{ fontSize: 16, paddingLeft: 10 }}>确认删除此条工厂信息吗?</p>
                </Modal>
            </div>
        );
    }
}

export default reduxUtility.connectComponent({
    component: RemoveOutputTargetModal,
    stateProps: [
        'lang',
        'appState',
        'regions',
        'parts'
    ],
    actionProps: []
});
