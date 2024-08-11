/**
 * Created by benyue.liu on 2017/4/25.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import { Button, Card, Form, message } from 'antd';
const createForm = Form.create;

import SettingSummaryNodeModal from '../components/SettingSummaryNodeModal';

class NodeSetControl extends Component {
    constructor(props) {
        super(props);
        this.state = {
            modalVisible: false,
            SettingSummaryNodeModal: createForm()(SettingSummaryNodeModal),
        };
    }

    render() {
        const { lang, value } = this.props;
        const { modalVisible, SettingSummaryNodeModal } = this.state;
        return (
            <div>
                <SettingSummaryNodeModal
                    visible={modalVisible}
                    data={value}
                    onChange={this.getFormData.bind(this)}
                    onShowModal={this.handleHideModal.bind(this)}
                />
                <Button style={{ position: 'relative' }} onClick={this.handleShowModalClick.bind(this)}>
                    {lang.addNode}
                </Button>
            </div>
        );
    }

    componentWillReceiveProps(nextProps) {
        if (nextProps.value != this.props.value) {
            this.setState({
                SettingSummaryNodeModal: createForm()(SettingSummaryNodeModal),
            });
        }
    }

    handleHideModal(visible) {
        this.setState({
            modalVisible: visible,
        });
    }

    handleShowModalClick() {
        this.setState({
            modalVisible: true,
        });
    }

    getFormData(values) {
        const { onChange } = this.props;
        onChange && onChange(values);
    }
}

export default reduxUtility.connectComponent({
    component: NodeSetControl,
    stateProps: ['lang'],
    actionProps: [],
});
