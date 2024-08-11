/**
 * Created by benyue.liu on 2017/5/25.
 */
import React, { Component } from 'react';
import ReactDOM from 'react-dom';
import { Input } from 'antd';

import * as rendererUtility from '../../utilities/rendererUtility';

class TextAttribute extends Component {
    render() {
        const { componentState, params, selected, disabled, dataSource, isInput } = this.props;
        if (componentState == 'archived') {
            return null;
        }

        const {
            fontColor,
            fontFamily,
            fontSize,
            fontItalicChecked,
            fontWeightChecked,
            horizontalAlignment,
            deleteLineChecked,
            underlineChecked,
            DataSourceName,
            textBackgroundColor,
            borderColor,
            borderWidth,
            borderType,
        } = params;
        let textStyle = {
            color: fontColor,
            fontFamily: fontFamily || 'normal',
            fontStyle: 'normal',
            fontSize: fontSize || 12,
            textAlign: horizontalAlignment || 'left',
            backgroundColor: textBackgroundColor,
            border: `${borderWidth}px ${borderType} ${borderColor}`,
        };
        if (fontItalicChecked) {
            textStyle.fontStyle = 'italic';
        }
        if (fontWeightChecked) {
            textStyle.fontWeight = 'bold';
        }
        if (deleteLineChecked && underlineChecked) {
            textStyle.textDecoration = 'line-through underline';
        } else {
            if (deleteLineChecked) {
                textStyle.textDecoration = 'line-through';
            }
            if (underlineChecked) {
                textStyle.textDecoration = 'underline';
            }
        }

        let shadeStyle = 'v-shade-container v-cursor-move';
        if (componentState == 'view' || componentState == 'export') {
            shadeStyle = 'v-shade-container';
        }

        return (
            <div className="v-relative-container">
                <Input
                    ref="textarea"
                    type="textarea"
                    value={dataSource}
                    style={textStyle}
                    className="v-text-input"
                    onFocus={this.handleTextFocus.bind(this)}
                    onBlur={this.handleTextBlur.bind(this)}
                    onChange={this.handleTextChange.bind(this)}
                />
                {!isInput || disabled || componentState == 'view' || componentState == 'export' ? <div className={shadeStyle}></div> : ''}
            </div>
        );
    }

    componentDidMount() {
        const { dataStatus, componentState, onLoaded } = this.props;
        const { DataSourceName } = this.props.params || {};
        this.setLoadDataTimeout();
        if (DataSourceName) {
            if (dataStatus != 100) {
                if (componentState == 'export' || componentState == 'archived') {
                    this.removeLoadDataTimeout();
                    onLoaded && onLoaded();
                }
            }
        } else {
            if (componentState == 'export' || componentState == 'archived') {
                this.removeLoadDataTimeout();
                onLoaded && onLoaded();
            }
        }
    }

    shouldComponentUpdate(nextProps) {
        if (nextProps.isMoving && nextProps.isMoving == this.props.isMoving) {
            return false;
        }
        return true;
    }

    componentDidUpdate(nextProps, nextState) {
        const { params, componentState, onLoaded, dataStatus, isInput } = this.props;
        const { DataSourceName } = params || {};
        if (DataSourceName) {
            if (dataStatus != nextProps.dataStatus && dataStatus != 100) {
                if (componentState == 'export' || componentState == 'archived') {
                    if (this.isRenderedComponent) {
                        return;
                    }
                    this.removeLoadDataTimeout();
                    onLoaded && onLoaded();
                }
            }
        }
        if (isInput != nextProps.isInput && isInput) {
            const $textarea = ReactDOM.findDOMNode(this.refs.textarea);
            $textarea && $textarea.focus();
        }
    }

    setLoadDataTimeout() {
        const { onLoaded, componentState } = this.props;
        if (componentState == 'export' || componentState == 'archived') {
            const timeout = rendererUtility.getRenderComponentTimeout();
            this.removeLoadDataTimeout();
            this.isRenderedComponent = false;
            this.loadDataTimeout = setTimeout(() => {
                this.isRenderedComponent = true;
                onLoaded && onLoaded();
            }, timeout);
        }
    }

    removeLoadDataTimeout() {
        this.loadDataTimeout && clearTimeout(this.loadDataTimeout);
    }

    handleTextFocus(e) {
        const { onFocus } = this.props;
        onFocus && onFocus(e);
    }

    handleTextBlur(e) {
        const { onBlur } = this.props;
        onBlur && onBlur(e);
    }

    handleTextChange(e) {
        e = e || window.event;
        e.preventDefault();
        e.stopPropagation();
        let value = e.target.value;
        const { onTextChange } = this.props;
        onTextChange(value);
    }
}

module.exports = TextAttribute;
