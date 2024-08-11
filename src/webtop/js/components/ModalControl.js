import React, { Component } from 'react';
import ReactDOM from 'react-dom';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';
import { Modal } from 'antd';

import FontAwesome from 'FontAwesome';

class ModalControl extends Component {
    constructor(props) {
        super(props);
        this.state = {
            modalPosition: null,
        };
        this.isMoveModal = false;
    }

    render() {
        const { visible, title, maskClosable, children, isMove = true, footer, width, style, okText, confirmLoading } = this.props;
        const { modalPosition } = this.state;

        let modalStyle = null;
        if (modalPosition) {
            modalStyle = {
                position: 'absolute',
                top: modalPosition.modalTop > 0 ? modalPosition.modalTop : 0,
                left: modalPosition.modalLeft > 0 ? modalPosition.modalLeft : 0,
            };
        }

        if (modalStyle) {
            style && (modalStyle = Object.assign({}, modalStyle, style));
        }

        let modalProps = {};
        if (footer !== undefined) {
            modalProps.footer = footer;
        }

        return (
            <Modal
                style={modalStyle}
                maskClosable={false}
                visible={visible}
                title={title}
                width={width}
                {...modalProps}
                okText={okText}
                confirmLoading={confirmLoading}
                onOk={this.handleOk.bind(this)}
                onCancel={this.handleCancel.bind(this)}
            >
                {isMove && <div className={'v-modal-move-btn'} ref="moveControl" onMouseDown={this.handleStartMoveModal.bind(this)}></div>}
                {children}
            </Modal>
        );
    }

    componentWillReceiveProps(nextProps) {
        if (this.props.visible != nextProps.visible && !nextProps.visible) {
            this.closeListenModalMoveEvent();
        }
    }

    componentWillUnmount() {
        this.closeListenModalMoveEvent();
    }

    handleStartMoveModal(e) {
        e.preventDefault();
        e.stopPropagation();
        this.isMoveModal = true;
        this.initPosition = this.getModalPosition();
        this.initMovePosition = {
            top: e.pageY,
            left: e.pageX,
        };
        this.handleListenModalMove();
    }

    handleOk() {
        const { onOk } = this.props;
        onOk && onOk();
    }

    handleCancel() {
        const { onCancel } = this.props;
        onCancel && onCancel();
    }

    handleListenModalMove() {
        this.listenMouseMoveEvent = (e) => {
            if (this.isMoveModal && this.initPosition) {
                e.preventDefault();
                e.stopPropagation();
                const initModalPosition = this.initPosition;
                const { top = 0, left = 0 } = this.initMovePosition || {};
                this.setState({
                    modalPosition: {
                        modalTop: initModalPosition.top + (e.pageY - top),
                        modalLeft: initModalPosition.left + (e.pageX - left),
                    },
                });
            }
        };
        webtopUtility.addEventHandler('mousemove', this.listenMouseMoveEvent);

        this.listenMouseUpEvent = (e) => {
            e.preventDefault();
            e.stopPropagation();
            this.isMoveModal = false;
            this.initPosition = null;
            this.initMovePosition = null;
            this.closeListenModalMoveEvent();
        };
        webtopUtility.addEventHandler('mouseup', this.listenMouseUpEvent);
    }

    closeListenModalMoveEvent() {
        if (this.listenMouseMoveEvent) {
            webtopUtility.removeEventHandler('mousemove', this.listenMouseMoveEvent);
        }
        if (this.listenMouseUpEvent) {
            webtopUtility.removeEventHandler('mousemove', this.listenMouseUpEvent);
        }
    }

    getModalPosition() {
        const $move = this.refs.moveControl;
        const $modalBody = $move && $move.parentNode;
        const $modalContent = $modalBody && $modalBody.parentNode;
        const $modal = $modalContent && $modalContent.parentNode;
        const top = ($modal && $modal.offsetTop) || 0;
        const left = ($modal && $modal.offsetLeft) || 0;
        return { top, left };
    }
}

export default reduxUtility.connectComponent({
    component: ModalControl,
    stateProps: [],
    actionProps: [],
});
