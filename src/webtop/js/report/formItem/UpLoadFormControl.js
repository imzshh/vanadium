/**
 * Created by benyue.liu on 2017/6/11.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as typeUtility from '../../utilities/typeUtility';
import * as uploadUtility from '../../utilities/uploadUtility';
import { Button, Icon, message } from 'antd';

class UpLoadFormControl extends Component {
    constructor(props) {
        super(props);
        this.state = {
            selfLoading: false,
        };
    }

    render() {
        const { lang, title, value, disabled, isUpLoadImage } = this.props;
        const { selfLoading } = this.state;
        const propsLoading = value && typeUtility.isNormalObject(value) ? true : false;
        const loadingState = isUpLoadImage ? selfLoading : propsLoading;
        return (
            <div className="v-display-inline">
                <Button style={{ position: 'relative' }} disabled={disabled || false} loading={loadingState}>
                    {title || lang.uploadFile}
                    <input type="file" className="v-report-upload-input" onChange={this.handleUploadImageClick.bind(this)} />
                </Button>
                {!disabled && (
                    <span className={value ? 'v-report-icon-btn' : 'v-hide-div'} onClick={this.handleDeleteCurrentImage.bind(this)}>
                        <Icon type="close-circle-o" />
                    </span>
                )}
            </div>
        );
    }

    shouldComponentUpdate(nextProps, nextState) {
        const { value, disabled } = this.props;
        const { selfLoading } = this.state;
        return nextProps.value != value || nextProps.disabled != disabled || nextState.selfLoading != selfLoading;
    }

    componentDidMount() {
        this.isMountedFlag = true;
        const { repositories, listRepositories } = this.props;
        if (!repositories) {
            listRepositories();
        }
    }

    componentWillUnmount() {
        this.isMountedFlag = false;
    }

    handleDeleteCurrentImage() {
        const { onChange } = this.props;
        onChange && onChange();
    }

    handleUploadImageClick(e) {
        e = e || window.event;
        e.preventDefault();
        const { type } = this.props;
        if (type == 'image') {
            this.getImageData(e);
        }
    }

    getImageData(e) {
        const { lang, onChange, isUpLoadImage } = this.props;
        let f = e.target.files[0];
        if (!f) {
            message.error(lang.noSelectedImage);
            return;
        }
        if (isUpLoadImage) {
            this.setState(
                {
                    selfLoading: true,
                },
                () => {
                    this.uploadImageRequest(f);
                },
            );
        } else {
            onChange && onChange(f);
        }
    }

    uploadImageRequest(file) {
        const { setError, repositories, onChange, lang } = this.props;
        uploadUtility.uploadImage(file, repositories, (err, data) => {
            if (this.isMountedFlag) {
                if (err) {
                    if (err == 'not a picture') {
                        this.setState(
                            {
                                selfLoading: false,
                            },
                            () => {
                                message.error(lang.pleaseSelectImage);
                            },
                        );
                    } else {
                        setError && setError(err);
                    }
                    return false;
                }
                this.setState(
                    {
                        selfLoading: false,
                    },
                    () => {
                        onChange && onChange(data.imgData, data.width, data.height);
                    },
                );
            }
        });
    }
}

export default reduxUtility.connectComponent({
    component: UpLoadFormControl,
    stateProps: ['lang', 'repositories'],
    actionProps: ['setError', 'listRepositories'],
});
