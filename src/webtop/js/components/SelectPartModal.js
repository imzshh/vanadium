/**
 * Created by Administrator on 2016-7-27.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import { Modal } from 'antd';

import ModalControl from './ModalControl';
import PartsTree from '../components/PartsTree';

class SelectPartModal extends Component {
    constructor(props) {
        super(props);
        this.state = {
            partId: props.current || null,
        };
    }

    render() {
        const { lang, title, visible } = this.props;
        const { partId } = this.state;

        return (
            <ModalControl
                maskClosable={false}
                title={title}
                visible={visible}
                onCancel={this.handleCancelModal.bind(this)}
                onOk={this.handleSureSelectedPart.bind(this)}
            >
                <div style={{ height: 360, width: '100%' }}>
                    <PartsTree onlyPart={true} partId={partId} noShowLevel="region" prompt={lang.searchPart} onSelect={this.handleSelectedPartId.bind(this)} />
                </div>
            </ModalControl>
        );
    }

    componentWillReceiveProps(nextProps) {
        if (nextProps.current != this.props.current && nextProps.current) {
            this.setState({
                partId: nextProps.current,
            });
        }
    }

    handleSelectedPartId(key) {
        if (key && key.length) {
            let part = key[0].split('_');
            if (part[0] == 'part') {
                this.setState({
                    partId: part[1],
                });
            }
        } else {
            this.setState({
                partId: '',
            });
        }
    }

    handleSureSelectedPart() {
        const { onSelected } = this.props;
        const { partId } = this.state;
        onSelected && onSelected(partId);
    }

    handleCancelModal() {
        const { onHide } = this.props;
        onHide && onHide();
    }
}

export default reduxUtility.connectComponent({
    component: SelectPartModal,
    stateProps: ['lang'],
    actionProps: [],
});
