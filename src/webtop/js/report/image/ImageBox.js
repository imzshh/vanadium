/**
 * Created by benyue.liu on 2017/6/16.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as typeUtility from '../../utilities/typeUtility';
import * as uploadUtility from '../../utilities/uploadUtility';
import * as rendererUtility from '../../utilities/rendererUtility';
import { message } from 'antd';
import DefaultContentPromptControl from '../DefaultContentPromptControl';
import LoadingControl from '../LoadingControl';

class ImageBox extends Component {
    constructor(props) {
        super(props);
        this.state = {
            loadingImage: false,
        };
    }

    render() {
        const { params, componentState, lang } = this.props;

        if (componentState == 'archived') {
            return null;
        }

        const { loadingImage } = this.state;
        const { width, height, imageData, borderColor, borderWidth = 0, borderType } = params || {};
        const imgClassName = componentState == 'view' ? 'v-report-image' : 'v-report-image v-cursor-move';
        const imageStyle = {
            border: `${borderWidth}px ${borderType} ${borderColor}`,
        };
        let imageWidth = width && width - 2 * (1 + borderWidth);
        let imageHeight = height && height - 2 * (1 + borderWidth);

        return (
            <div className="v-background-color-white v-report-chart" style={imageStyle}>
                {imageData && typeUtility.isString(imageData) && (
                    <img
                        ref="imageElement"
                        src={imageData}
                        alt="No image selected"
                        draggable={!componentState || componentState === 'edit' ? false : undefined}
                        width={imageWidth}
                        height={imageHeight}
                        className={imgClassName}
                        style={imageStyle}
                    />
                )}
                <LoadingControl isLoading={loadingImage} title={lang.uploading} />
                <DefaultContentPromptControl isShow={!imageData && !loadingImage} title="No image selected" />
            </div>
        );
    }

    componentDidMount() {
        this.isMountedImageFlag = true;
        const { componentState, onLoaded, params } = this.props;
        this.setLoadDataTimeout();
        const { imageData } = params || {};
        if (imageData && typeUtility.isNormalObject(imageData)) {
            this.setState(
                {
                    loadingImage: true,
                },
                () => {
                    this.uploadImageRequest(imageData);
                },
            );
        } else {
            this.listenImageLoaded();
        }
    }

    shouldComponentUpdate(nextProps) {
        if (nextProps.isMoving && nextProps.isMoving == this.props.isMoving) {
            return false;
        }
        return true;
    }

    componentDidUpdate(nextProps, nextState) {
        const { onLoaded, componentState } = this.props;
        const { imageData } = this.props.params || {};
        const nextImageData = nextProps.params.imageData;
        if (imageData != nextImageData) {
            if (imageData && typeUtility.isNormalObject(imageData)) {
                this.setState(
                    {
                        loadingImage: true,
                    },
                    () => {
                        this.uploadImageRequest(imageData);
                    },
                );
            } else {
                this.listenImageLoaded();
            }
        }
    }

    componentWillUnmount() {
        this.isMountedImageFlag = false;
    }

    listenImageLoaded() {
        const { onLoaded, componentState } = this.props;
        if (componentState == 'archived') {
            if (this.isRenderedComponent) {
                return;
            }
            this.removeLoadDataTimeout();
            onLoaded && onLoaded();
            return;
        }
        if (componentState == 'export') {
            const $image = this.refs.imageElement;
            if (!$image) {
                if (this.isRenderedComponent) {
                    return;
                }
                this.removeLoadDataTimeout();
                onLoaded && onLoaded();
                return;
            }

            if ($image.complete) {
                if (this.isRenderedComponent) {
                    return;
                }
                this.removeLoadDataTimeout();
                onLoaded && onLoaded();
            } else {
                $image.onload = (e) => {
                    if (this.isRenderedComponent) {
                        return;
                    }
                    this.removeLoadDataTimeout();
                    onLoaded && onLoaded();
                };
                $image.onerror = (e) => {
                    if (this.isRenderedComponent) {
                        return;
                    }
                    this.removeLoadDataTimeout();
                    onLoaded && onLoaded();
                };
            }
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

    uploadImageRequest(file) {
        const { setError, repositories, lang, onUpLoadImage } = this.props;
        uploadUtility.uploadImage(file, repositories, (err, data) => {
            if (this.isMountedImageFlag) {
                if (err) {
                    if (err == 'not a picture') {
                        this.setState(
                            {
                                loadingImage: false,
                            },
                            () => {
                                onUpLoadImage && onUpLoadImage();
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
                        loadingImage: false,
                    },
                    () => {
                        onUpLoadImage && onUpLoadImage(data);
                    },
                );
            }
        });
    }
}

export default reduxUtility.connectComponent({
    component: ImageBox,
    stateProps: ['lang', 'repositories'],
    actionProps: ['setError'],
});
