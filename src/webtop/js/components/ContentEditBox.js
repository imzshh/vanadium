/**
 * Created by benyue.liu on 2016/11/7.
 */
import React, { Component } from 'react';
import ReactDOM from 'react-dom';
import uuid from 'node-uuid';
import * as reduxUtility from '../utilities/reduxUtility';

class ContentEditBox extends Component {
    constructor(props) {
        super(props);
        this.state = {
            id: 'content' + uuid.v1(),
        };
    }

    render() {
        const { lang, value, style, className, editable } = this.props;
        const { id } = this.state;
        let pStyle = {};
        if (style && typeof style === 'object') {
            pStyle = Object.assign({}, pStyle, style);
        }
        return (
            <p
                data-value={value}
                ref={id}
                contentEditable={editable}
                style={pStyle}
                className={className}
                onBlur={(e) => {
                    this.handleTextValueChange(e);
                }}
            ></p>
        );
    }

    componentDidMount() {
        const { id } = this.state;
        const eleObj = ReactDOM.findDOMNode(this.refs[id]);
        eleObj.innerHTML = eleObj.getAttribute('data-value');
    }

    componentDidUpdate(nextProps) {
        if (nextProps.value != this.props.value) {
            const { id } = this.state;
            const eleObj = ReactDOM.findDOMNode(this.refs[id]);
            eleObj.innerHTML = eleObj.getAttribute('data-value');
        }
    }

    handleTextValueChange(e) {
        const { onChange } = this.props;
        if (onChange) {
            const textObj = {
                sectionType: 'text',
                content: e.target.innerHTML,
            };
            onChange(textObj);
        }
    }
}

export default reduxUtility.connectComponent({
    component: ContentEditBox,
    stateProps: ['lang'],
    actionProps: [],
});
